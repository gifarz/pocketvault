import type { MetadataRoute } from "next";
import { CURATED_SOLANA_RWAS } from "@/lib/rwa-catalog";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL || "https://pocketvault-sol.pages.dev";
  const now = new Date();

  const assetRoutes: MetadataRoute.Sitemap = CURATED_SOLANA_RWAS.map(
    (asset) => ({
      url: `${baseUrl}/explore/${asset.id}`,
      lastModified: now,
      changeFrequency: "hourly",
      priority: 0.85,
    })
  );

  return [
    {
      url: baseUrl,
      lastModified: now,
      changeFrequency: "hourly",
      priority: 1,
    },
    {
      url: `${baseUrl}/explore`,
      lastModified: now,
      changeFrequency: "hourly",
      priority: 0.95,
    },
    ...assetRoutes,
    {
      url: `${baseUrl}/check`,
      lastModified: now,
      changeFrequency: "hourly",
      priority: 0.95,
    },
    {
      url: `${baseUrl}/simulator`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/vault`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/gift`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.4,
    },
  ];
}
