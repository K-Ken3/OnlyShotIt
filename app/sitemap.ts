import type { MetadataRoute } from "next";
import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";

const BASE = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://127.0.0.1:3000").replace(/\/$/, "");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${BASE}/work`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE}/services`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE}/about`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE}/book`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE}/contact`, changeFrequency: "yearly", priority: 0.6 },
  ];

  try {
    const [projects, services] = await Promise.all([
      sql<{ slug: string; updated_at: string }>("SELECT slug, updated_at FROM projects WHERE published = true"),
      sql<{ slug: string; updated_at: string }>("SELECT slug, updated_at FROM services WHERE published = true"),
    ]);

    return [
      ...staticRoutes,
      ...projects.map((p) => ({ url: `${BASE}/work/${p.slug}`, lastModified: p.updated_at, changeFrequency: "monthly" as const, priority: 0.7 })),
      ...services.map((s) => ({ url: `${BASE}/services/${s.slug}`, lastModified: s.updated_at, changeFrequency: "monthly" as const, priority: 0.8 })),
    ];
  } catch {
    return staticRoutes;
  }
}
