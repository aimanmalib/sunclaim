import { cookies } from "next/headers";
import { config } from "@/lib/config";
import { PREVIEW_COOKIE, clock, mode, type Mode } from "@/lib/launch";

/** The mode of the current request: the clock against kit.config.json publicAt, then the preview cookie. */
export async function getMode(): Promise<Mode> {
  return mode({
    now: clock(process.env.KIT_NOW),
    publicAt: config.publicAt,
    cookie: (await cookies()).get(PREVIEW_COOKIE)?.value,
    token: process.env.PREVIEW_TOKEN,
  });
}
