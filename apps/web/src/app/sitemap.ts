import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/env";
import { getNews } from "@/lib/data";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl.replace(/\/$/, "");
  const news = await getNews();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${base}/`, changeFrequency: "monthly", priority: 1 },
    { url: `${base}/libreria`, changeFrequency: "yearly", priority: 0.7 },
    { url: `${base}/libros`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/servicios`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/novedades`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${base}/visitanos`, changeFrequency: "yearly", priority: 0.8 },
    { url: `${base}/legal/aviso-legal`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${base}/legal/privacidad`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${base}/legal/cookies`, changeFrequency: "yearly", priority: 0.2 },
  ];

  const newsRoutes: MetadataRoute.Sitemap = news.map((post) => ({
    url: `${base}/novedades/${post.slug}`,
    lastModified: new Date(post.publishedAt),
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [...staticRoutes, ...newsRoutes];
}
