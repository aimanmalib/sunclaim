import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/config";
import { pages } from "@/lib/pages";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", ...pages.map((page) => page.path)].map((path) => ({ url: `${siteUrl}${path}` }));
}
