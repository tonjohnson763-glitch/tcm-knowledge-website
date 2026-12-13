import kb from "./knowledge.json";

export type KbEntry = {
  id: string; category: string; nameEn: string; nameZh: string;
  pinyin: string; latin: string; summary: string; source: string;
};

const entries = (kb as { entries: KbEntry[] }).entries;
export const kbCount = entries.length;

// Keyword retrieval (no vector DB): score entries by token overlap across
// English / pinyin / Latin / Chinese name fields. Cheap, deterministic,
// runs inside the Worker with the bundled JSON knowledge base.
export function retrieve(question: string, limit = 5): KbEntry[] {
  const q = question.toLowerCase();
  const tokens = q.split(/[^a-z0-9\u4e00-\u9fff]+/).filter((t) => t.length >= 2);
  const scored = entries.map((e) => {
    const hay = `${e.nameEn} ${e.pinyin} ${e.latin} ${e.nameZh} ${e.summary}`.toLowerCase();
    let score = 0;
    for (const t of tokens) {
      if (e.nameZh && t.includes(e.nameZh)) score += 10;
      if (e.pinyin && q.includes(e.pinyin.toLowerCase())) score += 10;
      if (hay.includes(t)) score += t.length >= 4 ? 3 : 1;
    }
    if (e.nameZh && q.includes(e.nameZh)) score += 10;
    return { e, score };
  }).filter((s) => s.score > 0).sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.e);
}

export function formatContext(hits: KbEntry[]): string {
  return hits.map((h, i) =>
    `[${i + 1}] ${h.nameEn || h.nameZh} ${h.nameZh ? `(${h.nameZh}${h.pinyin ? ", " + h.pinyin : ""}${h.latin ? ", " + h.latin : ""})` : ""} — ${h.summary} Source: ${h.source}`
  ).join("\n");
}
