import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { config, siteUrl } from "@/lib/config";
import { launchWords } from "@/lib/launch";
import { getMode } from "@/lib/launch-server";
import { getT } from "@/lib/i18n-server";
import { Providers } from "@/components/kit/providers";
import { Toaster } from "@/components/ui/sonner";

export async function generateMetadata(): Promise<Metadata> {
  const [{ t, locale }, mode] = await Promise.all([getT(), getMode()]);
  // The holding page shares only who it is for and when it opens; the preview keeps noindex like the holding page.
  const words = launchWords(config.publicAt, locale, config.launchZone);
  const title = mode === "holding" ? t("holdingMeta.title", words) : t("meta.title");
  const description = mode === "holding" ? t("holdingMeta.description", words) : t("meta.description");
  const indexable = mode === "public";
  return {
    metadataBase: new URL(siteUrl),
    title,
    description,
    applicationName: config.name,
    alternates: { canonical: "/" },
    // noindex until the public switch: the page is shareable (previews work) but stays out of search results.
    robots: { index: indexable, follow: indexable },
    openGraph: {
      type: "website",
      siteName: config.name,
      title,
      description,
      url: "/",
      images: [{ url: "/og.png", width: 1200, height: 630, alt: t("hero.title") }],
    },
    twitter: { card: "summary_large_image", title, description, images: ["/og.png"] },
  };
}

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: ReactNode }) {
  const { locale, messages } = await getT();
  return (
    <html lang={locale}>
      <head>
        <link rel="preload" href="/fonts/figtree-latin.woff2" as="font" type="font/woff2" crossOrigin="" />
      </head>
      <body>
        <Providers locale={locale} messages={messages}>
          {children}
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}
