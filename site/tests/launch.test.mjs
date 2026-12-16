// The public switch (lib/launch.ts), without a server: `npm test`. Node 22 strips the types on import.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { clock, digest, isPublic, launchWords, mode, previewOpen, same, TOKEN_MIN } from "../lib/launch.ts";

const kit = JSON.parse(readFileSync(new URL("../kit.config.json", import.meta.url), "utf8"));
const AT = "2026-12-21T20:00:00Z"; // a fixture, not the configured value: the config may move
const before = new Date(Date.parse(AT) - 1);
const after = new Date(Date.parse(AT));
const TOKEN = "t".repeat(TOKEN_MIN);

test("kit.config.json publicAt and launchZone are readable", () => {
  assert.ok(Number.isFinite(Date.parse(kit.publicAt)), "publicAt parses as a date");
  assert.match(kit.publicAt, /Z$|[+-]\d\d:\d\d$/, "publicAt carries its zone");
  assert.doesNotThrow(() => new Intl.DateTimeFormat("en", { timeZone: kit.launchZone }), "launchZone is an IANA zone");
});

test("public exactly from publicAt, not one millisecond before", () => {
  assert.equal(isPublic(before, AT), false);
  assert.equal(isPublic(after, AT), true);
});

test("missing or broken publicAt keeps the holding page", () => {
  assert.equal(isPublic(after, undefined), false);
  assert.equal(isPublic(after, ""), false);
  assert.equal(isPublic(after, "next tuesday"), false);
});

test("the clock override wins only when it parses", () => {
  const real = () => new Date(0);
  assert.equal(clock(AT, real).toISOString(), new Date(AT).toISOString());
  assert.equal(clock(undefined, real).getTime(), 0);
  assert.equal(clock("garbage", real).getTime(), 0);
});

test("the preview cookie holds the digest, never the token", async () => {
  const d = await digest(TOKEN);
  assert.match(d, /^[0-9a-f]{64}$/);
  assert.equal(await previewOpen(d, TOKEN), true);
  assert.equal(await previewOpen(TOKEN, TOKEN), false);
  assert.equal(await previewOpen(await digest("wrong" + TOKEN), TOKEN), false);
});

test("no token, or a short one, means no preview at all", async () => {
  assert.equal(await previewOpen(await digest(""), undefined), false);
  const short = "s".repeat(TOKEN_MIN - 1);
  assert.equal(await previewOpen(await digest(short), short), false);
  assert.equal(await previewOpen(undefined, TOKEN), false);
});

test("same() compares whole strings", () => {
  assert.equal(same("abc", "abc"), true);
  assert.equal(same("abc", "abd"), false);
  assert.equal(same("abc", "abcd"), false);
});

test("mode: holding, preview with the cookie, public for everyone after the switch", async () => {
  const cookie = await digest(TOKEN);
  assert.equal(await mode({ now: before, publicAt: AT, cookie: undefined, token: TOKEN }), "holding");
  assert.equal(await mode({ now: before, publicAt: AT, cookie, token: TOKEN }), "preview");
  assert.equal(await mode({ now: after, publicAt: AT, cookie: undefined, token: undefined }), "public");
  assert.equal(await mode({ now: after, publicAt: AT, cookie, token: TOKEN }), "public");
});

test("launch words are in the visitor's language and the launch zone", () => {
  const en = launchWords(AT, "en", "Asia/Kuala_Lumpur");
  const ms = launchWords(AT, "ms", "Asia/Kuala_Lumpur");
  assert.equal(en.day, "22 December"); // 20:00 UTC on the 21st is the 22nd in Kuala Lumpur
  assert.equal(ms.day, "22 Disember");
  assert.match(en.date, /Tuesday/);
  assert.match(ms.date, /Selasa/);
  assert.match(en.date, /04:00/);
  assert.equal(launchWords(AT, "en", "UTC").day, "21 December");
});
