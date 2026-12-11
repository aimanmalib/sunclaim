import type { Metadata } from "next";
import { getT } from "@/lib/i18n-server";
import { Logo, Mark } from "@/components/kit/logo";
import { Rooftop } from "@/components/sunclaim/rooftop";

export const metadata: Metadata = { robots: { index: false } };

// Source of the share card and the home-screen icon. `npm run og` screenshots the two boxes into
// public/og.png (1200×630) and app/apple-icon.png (180×180), so both follow the tokens and the copy.
export default async function ShareCardPage() {
  const { t } = await getT();
  return (
    <main className="flex flex-col items-start gap-8 p-8">
      <div data-og="card" className="grid aspect-[1200/630] w-300 grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] items-center gap-12 border-b-8 border-primary bg-background p-16">
        <div className="flex h-full flex-col justify-between">
          <Logo className="text-3xl" />
          <p className="text-7xl font-bold tracking-display">{t("hero.title")}</p>
          <p className="text-xl text-muted-foreground">{t("hero.status")}</p>
        </div>
        <Rooftop label={t("scene.label")} />
      </div>
      <div data-og="icon" className="grid size-45 place-items-center bg-background">
        <Mark className="size-32" />
      </div>
    </main>
  );
}
