import Link from "next/link";
import { site } from "@/lib/config";
import type { T } from "@/lib/i18n";
import { Rooftop, Routes } from "@/components/sunclaim/rooftop";
import { Facts } from "@/components/sunclaim/facts";
import { Button } from "@/components/ui/button";

const STEPS = ["report", "decide", "draft"] as const;
const JUDGE_STEPS = ["register", "report", "edit", "clean"] as const;

/**
 * The full site, shown from the public switch (and before it, to holders of the preview link): the question the
 * product answers, the four answers, how a report becomes a draft, and the same plain sections as the holding page.
 * The judge section repeats the «try your own installation» steps of docs/JUDGES.md (values in data/site.json).
 */
export function FullPage({ t }: { t: T }) {
  const judge = site.judgeTry;
  const judgeVars = { serial: judge.serial, brand: judge.brand, years: judge.oldYears };
  return (
    <>
      <section className="mx-auto max-w-content px-5 pt-6 sm:px-8 lg:pt-12" data-mode="full">
        <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-16">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-2 rounded-full border border-foreground px-3 py-1 text-sm font-semibold" data-testid="status">
              <span aria-hidden="true" className="size-2 rounded-full bg-primary" />
              {t("hero.status")}
            </p>
            <h1 className="mt-6 text-7xl font-bold tracking-display">{t("hero.title")}</h1>
            <p className="mt-6 max-w-prose text-lg">{t("hero.lead")}</p>
            <p className="mt-4 max-w-prose text-muted-foreground">
              {t("hero.statusDetail")} {t("hero.person")}
            </p>
            <Button asChild size="lg" className="mt-8">
              <Link href="/try" prefetch={false}>
                {t("hero.try")}
              </Link>
            </Button>
          </div>
          <div className="flex min-w-0 flex-col gap-8">
            <Rooftop label={t("scene.label")} />
            <Routes caption={t("hero.routes")} labels={site.outcomes.map((id) => t(`outcome.${id}`))} />
          </div>
        </div>
      </section>
      <Facts
        items={[
          {
            id: "how",
            title: t("how.title"),
            body: (
              <ol className="flex flex-col gap-3">
                {STEPS.map((step) => (
                  <li key={step}>{t(`how.${step}`)}</li>
                ))}
              </ol>
            ),
          },
          {
            id: "judges",
            title: t("judges.title"),
            body: (
              <>
                <p>{t("judges.lead", { minutes: judge.minutes })}</p>
                <ol className="mt-4 flex list-decimal flex-col gap-3 pl-6 marker:font-semibold">
                  {JUDGE_STEPS.map((step) => (
                    <li key={step}>{t(`judges.${step}`, judgeVars)}</li>
                  ))}
                </ol>
                <p className="mt-4">
                  <Link href="/judges" prefetch={false} className="font-semibold underline underline-offset-4">
                    {t("judges.guide")}
                  </Link>
                </p>
              </>
            ),
          },
          { id: "forge", title: t("about.forgeTitle"), body: t("about.forgeBody") },
          { id: "who", title: t("about.whoTitle"), body: t("about.whoBody") },
          { id: "source", title: t("about.sourceTitle"), body: t("about.sourceBody") },
        ]}
      />
    </>
  );
}
