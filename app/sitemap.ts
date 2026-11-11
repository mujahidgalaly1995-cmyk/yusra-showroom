import type { MetadataRoute } from "next";
import { readStore } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const store = await readStore();
  const now = new Date();

  const staticRoutes = ["", "/designs", "/about", "/contact"].map((path) => ({
    url: `${base}${path}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.8,
  }));

  const designRoutes = store.designs
    .filter((design) => design.status === "published")
    .map((design) => ({
      url: `${base}/designs/${design.slug}`,
      lastModified: new Date(design.updatedAt),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    }));

  return [...staticRoutes, ...designRoutes];
}
