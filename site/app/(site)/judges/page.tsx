import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { guide } from "@/lib/guide";
import { getT } from "@/lib/i18n-server";
import { getMode } from "@/lib/launch-server";
import { pageMeta } from "@/lib/page-meta";
import { Facts } from "@/components/sunclaim/facts";
import { GuideBlocks } from "@/components/sunclaim/guide";

const vars = { minutes: guide.minutes };

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return pageMeta({ title: t("guide.metaTitle"), description: t("guide.metaDescription", vars), path: "/judges", imageAlt: t("hero.title") });
}

// The judge guide: docs/JUDGES.md, converted by scripts/jana-panduan.mjs. It opens with the full site, not before.
export default async function JudgesPage() {
  const [{ t, locale }, mode] = await Promise.all([getT(), getMode()]);
  if (mode === "holding") notFound();
  return (
    <>
      <section className="mx-auto max-w-content px-5 pt-6 sm:px-8 lg:pt-12">
        <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-16">
          <div className="min-w-0">
            <h1 className="text-7xl font-bold tracking-display">{t("guide.title", vars)}</h1>
            <p className="mt-6 max-w-prose text-lg">{t("guide.lead")}</p>
            {locale !== guide.lang && <p className="mt-4 max-w-prose text-muted-foreground">{t("guide.language")}</p>}
            <div lang={guide.lang} className="mt-6 max-w-prose">
              <GuideBlocks blocks={guide.intro} />
            </div>
          </div>
          <div className="flex min-w-0 flex-col gap-8">
            <figure>
              {/* eslint-disable-next-line @next/next/no-img-element -- one small WebP at its own size; no loader needed */}
              <img src="/guide/panel-r4.webp" alt={t("guide.captureAlt")} width={710} height={620} className="h-auto w-full rounded-lg border border-foreground" />
              <figcaption className="mt-3 text-sm text-muted-foreground">{t("guide.capture")}</figcaption>
            </figure>
            <nav aria-labelledby="guide-contents">
              <p id="guide-contents" className="font-semibold">
                {t("guide.contents")}
              </p>
              <ul lang={guide.lang} className="mt-3 border-b border-foreground">
                {guide.sections.map((section) => (
                  <li key={section.id} className="border-t border-foreground">
                    <a href={`#fact-${section.id}`} className="flex min-h-touch items-center py-2 underline-offset-4 hover:underline">
                      {section.title}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      </section>
      <div lang={guide.lang}>
        <Facts items={guide.sections.map((s) => ({ id: s.id, title: s.title, body: <GuideBlocks blocks={s.blocks} /> }))} />
      </div>
    </>
  );
}
