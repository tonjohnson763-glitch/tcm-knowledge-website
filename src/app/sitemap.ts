import type { MetadataRoute } from "next";
import { categories } from "@/lib/content";

const BASE = "https://tcm-knowledge-website.tonjohnson763.workers.dev";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", "/ask", "/pricing", "/skills", "/privacy", "/terms", "/refund", ...categories.map((c) => `/category/${c.slug}`)];
  return paths.map((p) => ({ url: `${BASE}${p}`, changeFrequency: p === "/" ? "weekly" : "monthly", priority: p === "/" ? 1 : 0.7 }));
}
