import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/review", "/api/"] },
    sitemap: "https://tcm-knowledge-website.tonjohnson763.workers.dev/sitemap.xml",
  };
}
