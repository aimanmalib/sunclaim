import { config } from "@/lib/config";
import { getT } from "@/lib/i18n-server";
import { launchWords } from "@/lib/launch";
import { getMode } from "@/lib/launch-server";
import { FullPage } from "@/components/sunclaim/full";
import { HoldingPage } from "@/components/sunclaim/holding";

// One address, two pages: the holding page until kit.config.json publicAt (lib/launch.ts), the full site after it or
// with the preview cookie. The switch is the clock, so going public needs no redeploy.
export default async function Home() {
  const [{ t, locale }, mode] = await Promise.all([getT(), getMode()]);
  if (mode === "holding") return <HoldingPage t={t} {...launchWords(config.publicAt, locale, config.launchZone)} />;
  return <FullPage t={t} />;
}
