import type { T } from "@/lib/i18n";
import { Rooftop } from "@/components/sunclaim/rooftop";
import { Facts } from "@/components/sunclaim/facts";

/**
 * Before the public switch: who it is for and when it opens, the entry's drawing, and four plain sections. No product
 * detail (no answers, no flow): that waits behind the preview link until launch day. No buttons: nothing to try yet.
 */
export function HoldingPage({ t, day, date }: { t: T; day: string; date: string }) {
  return (
    <>
      <section className="mx-auto max-w-content px-5 pt-6 sm:px-8 lg:pt-12" data-mode="holding">
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-16">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-2 rounded-full border border-foreground px-3 py-1 text-sm font-semibold" data-testid="status">
              <span aria-hidden="true" className="size-2 rounded-full bg-primary" />
              {t("holding.status", { day })}
            </p>
            <h1 className="mt-6 text-7xl font-bold tracking-display">{t("holding.title")}</h1>
            <p className="mt-6 max-w-prose text-lg">{t("holding.lead", { date })}</p>
          </div>
          <div className="min-w-0">
            <Rooftop label={t("scene.label")} />
          </div>
        </div>
      </section>
      <Facts
        items={[
          { id: "launch", title: t("holding.launchTitle", { day }), body: t("holding.launchBody", { date }) },
          { id: "forge", title: t("about.forgeTitle"), body: t("about.forgeBody") },
          { id: "who", title: t("about.whoTitle"), body: t("about.whoBody") },
          { id: "source", title: t("about.sourceTitle"), body: t("about.sourceBody") },
        ]}
      />
    </>
  );
}
