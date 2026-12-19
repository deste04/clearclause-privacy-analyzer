import type { MetadataRoute } from "next";

// Vercel sets this in production; locally the links point at the dev server.
export const site = process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: site, priority: 1 }, { url: `${site}/browse`, priority: 0.8 }, { url: `${site}/extension`, priority: 0.6 }, { url: `${site}/privacy`, priority: 0.3 }];
}
