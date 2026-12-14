import { webSearch } from "./web-search";

// Daily knowledge extraction: the Agent pulls structured TCM entries from
// whitelisted public sources (Europe PMC / PubMed metadata) and stores them
// in Cloudflare D1 as PENDING review. Approved entries are later merged into
// the live knowledge base by a human; pending entries are never cited in Q&A.
// Baidu content is not extracted (no free API, copyrighted) — reference
// links only, see web-search.ts.

export const EXTRACT_TOPICS = [
  "astragalus huangqi", "ginseng ren shen", "acupuncture pain",
  "traditional chinese medicine herb safety", "licorice gan cao",
  "angelica dang gui", "rehmannia di huang", "coptis huang lian",
  "salvia dan shen", "poria fu ling", "atractylodes bai zhu",
  "schisandra wu wei zi",
];

export type ExtractedEntry = {
  title: string; summary: string; source: string; sourceUrl: string;
  license: string; topic: string; extractedAt: string; reviewStatus: string;
};

// Rotate one topic per day so coverage grows without hammering the APIs.
export function topicForToday(date = new Date()): string {
  const day = Math.floor(date.getTime() / 86400000);
  return EXTRACT_TOPICS[day % EXTRACT_TOPICS.length];
}

export async function extractToday(): Promise<ExtractedEntry[]> {
  const topic = topicForToday();
  const hits = await webSearch(topic);
  const now = new Date().toISOString();
  return hits.map((h) => ({
    title: h.title,
    summary: h.snippet,
    source: h.source,
    sourceUrl: h.url,
    license: "Public bibliographic metadata (Europe PMC/PubMed); abstract excerpt for review only",
    topic,
    extractedAt: now,
    reviewStatus: "pending",
  }));
}

type D1Like = {
  prepare: (sql: string) => {
    bind: (...args: unknown[]) => { run: () => Promise<unknown>; all: () => Promise<{ results: Record<string, unknown>[] }> };
    all: () => Promise<{ results: Record<string, unknown>[] }>;
  };
};

export async function getDb(): Promise<D1Like | null> {
  try {
    const { getCloudflareContext } = await import("@opennextjs/cloudflare");
    const { env } = await getCloudflareContext({ async: true });
    return ((env as Record<string, unknown>).DB as D1Like) || null;
  } catch {
    return null;
  }
}

export async function storeExtracted(entries: ExtractedEntry[]): Promise<{ stored: number; backend: string }> {
  const db = await getDb();
  if (!db) return { stored: 0, backend: "none (D1 binding missing; repo pending JSON fallback)" };
  let stored = 0;
  for (const e of entries) {
    await db.prepare(
      "INSERT OR IGNORE INTO extracted_entries (title, summary, source, source_url, license, topic, extracted_at, review_status) VALUES (?, ?, ?, ?, ?, ?, ?, 'pending')"
    ).bind(e.title, e.summary, e.source, e.sourceUrl, e.license, e.topic, e.extractedAt).run();
    stored += 1;
  }
  return { stored, backend: "cloudflare-d1:herbmind-knowledge" };
}

export async function cloudStats(): Promise<{ total: number; pending: number; approved: number; lastExtracted: string | null; backend: string }> {
  const db = await getDb();
  if (!db) return { total: 0, pending: 0, approved: 0, lastExtracted: null, backend: "none" };
  try {
    const { results } = await db.prepare(
      "SELECT COUNT(*) AS total, SUM(review_status='pending') AS pending, SUM(review_status='approved') AS approved, MAX(extracted_at) AS last FROM extracted_entries"
    ).all();
    const r = results[0] || {};
    return {
      total: Number(r.total || 0), pending: Number(r.pending || 0),
      approved: Number(r.approved || 0),
      lastExtracted: (r.last as string) || null,
      backend: "cloudflare-d1:herbmind-knowledge",
    };
  } catch {
    return { total: 0, pending: 0, approved: 0, lastExtracted: null, backend: "d1-error" };
  }
}
