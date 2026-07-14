import type { MetadataRoute } from "next";
import { mockNews } from "@/data/mock-news";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.dominio.com";

  return [
    "",
    "/noticias",
    "/politica-de-privacidad",
    ...mockNews.map((post) => `/noticias/${post.slug}`)
  ].map((path) => ({
    url: `${siteUrl}${path}`,
    lastModified: new Date()
  }));
}
