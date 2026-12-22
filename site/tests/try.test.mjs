// The engine behind /try gives the decisions the judge guide promises (site/data/judge-guide.json, step 3).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { decisions, open, reports } from "../lib/try-engine.mjs";

const guide = JSON.parse(readFileSync(new URL("../data/judge-guide.json", import.meta.url), "utf8"));
const text = (runs) => runs.map((run) => (typeof run === "string" ? run : text(run.content))).join("");
const table = guide.sections.flatMap((section) => section.blocks).find((block) => block.type === "table");

test("every sample report gets the decision in the guide's table", () => {
  assert.deepEqual(
    reports.map((r) => [`${r.ref}: ${r.en}`, open(r.ref, "en").decisionLabel]),
    table.rows.map((row) => [text(row[0]), text(row[2])]),
  );
  assert.equal(new Set(reports.map((r) => open(r.ref, "en").decision)).size, decisions.length);
});

test("the cause changes the answer on R4, and the paying warranty covers the report date", () => {
  assert.equal(open("R4", "en").decision, "needs_information");
  for (const [cause, decision, pays] of [["product", "manufacturer_claim", "product"], ["installation", "installer_workmanship", "workmanship"]]) {
    const opened = open("R4", "en", cause);
    assert.equal(opened.decision, decision);
    const paying = opened.timeline.warranties.filter((w) => w.pays);
    assert.deepEqual(paying.map((w) => w.id), [pays]);
    assert.ok(paying[0].to >= opened.timeline.at);
    assert.match(paying[0].value, /\d{4}-\d{2}-\d{2}/);
  }
});
