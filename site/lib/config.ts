import kit from "@/kit.config.json";
import raw from "@/data/site.json";

// Identity of this entry (name, URL, event, accent, radius) lives in kit.config.json.
export const config = kit as {
  name: string;
  slug: string;
  url: string;
  repo: string;
  slides: string;
  video: string;
  event: string;
  /** ISO time the full site goes public (holding page and noindex until then). See lib/launch.ts. */
  publicAt: string;
  /** IANA time zone the launch date is shown in. */
  launchZone: string;
  defaultLocale: string;
  locales: string[];
  theme: "light" | "dark";
  accent: string;
  radius: number;
};

/** Public address. KIT_URL overrides kit.config.json for local checks and previews; production reads the file. */
export const siteUrl = (process.env.KIT_URL || config.url).replace(/\/$/, "");

/** Content settings of the public site (data/site.json): which outcomes to show, which panel is the faulty one. */
export const site = raw as {
  outcomes: string[];
  faultyPanel: number;
  /** The sample report /try opens on. */
  tryStart: string;
  judgeTry: { serial: string; brand: string; minutes: number; oldYears: number };
};
