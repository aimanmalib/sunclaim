import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getT } from "@/lib/i18n-server";
import { getMode } from "@/lib/launch-server";
import { pageMeta } from "@/lib/page-meta";
import { TryIt } from "@/components/sunclaim/try-it";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return pageMeta({ title: t("try.metaTitle"), description: t("try.metaDescription"), path: "/try", imageAlt: t("hero.title") });
}

// The app's own engine in the browser, over its sample reports (lib/try-engine.mjs). It opens with the full site.
export default async function TryPage() {
  const [{ t }, mode] = await Promise.all([getT(), getMode()]);
  if (mode === "holding") notFound();
  return (
    <div className="mx-auto max-w-content px-5 pt-6 sm:px-8 lg:pt-10">
      <h1 className="text-7xl font-bold tracking-display">{t("try.title")}</h1>
      <p className="mt-5 max-w-prose text-lg">{t("try.lead")}</p>
      <TryIt />
      <p className="mt-12 max-w-prose text-lg">
        {t("try.next")}{" "}
        <Link href="/judges" prefetch={false} className="font-semibold underline underline-offset-4">
          {t("judges.guide")}
        </Link>
      </p>
    </div>
  );
}
