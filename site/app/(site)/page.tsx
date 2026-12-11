import { site } from "@/lib/config";
import { getT } from "@/lib/i18n-server";
import { Rooftop, Routes } from "@/components/sunclaim/rooftop";

// Holding page until the app and its demo exist: the question the product answers, what it is, the four answers,
// and an honest "coming soon". No buttons: there is nothing to try yet, so nothing pretends there is.
export default async function Home() {
  const { t } = await getT();
  return (
    <section className="mx-auto max-w-content px-5 pt-6 sm:px-8 lg:pt-12">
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
        </div>
        <div className="flex min-w-0 flex-col gap-8">
          <Rooftop label={t("scene.label")} />
          <Routes caption={t("hero.routes")} labels={site.outcomes.map((id) => t(`outcome.${id}`))} />
        </div>
      </div>
    </section>
  );
}
