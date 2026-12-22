import type { Metadata } from "next";
import { config } from "@/lib/config";

/** Title, description, canonical address and share card of one page. Next replaces `openGraph` whole, so every page builds all of it here. */
export function pageMeta(page: { title: string; description: string; path: string; imageAlt: string }): Metadata {
  const { title, description, path, imageAlt } = page;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: config.name,
      title,
      description,
      url: path,
      images: [{ url: "/og.png", width: 1200, height: 630, alt: imageAlt }],
    },
    twitter: { card: "summary_large_image", title, description, images: ["/og.png"] },
  };
}
