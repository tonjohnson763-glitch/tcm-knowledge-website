// Optional live web retrieval for the Agent ("smart search").
//
// Safety design:
// - Only two fixed, authoritative public APIs are contacted (Europe PMC and
//   NCBI PubMed E-utilities). The user's question is sent as a search term,
//   never as a URL, so there is no SSRF surface: hosts are hard-coded.
// - No paywalled or login-gated content is fetched; only public metadata
//   (title, journal, year, abstract snippet) returned by those APIs.
// - Hard timeout and small result cap keep Worker latency bounded.

export type WebHit = {
  title: string;
  source: string; // journal / database name
  year: string;
  url: string;
  snippet: string;
};

const TIMEOUT_MS = 10000;
const MAX_HITS = 4;

async function fetchJson(url: string): Promise<unknown> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      headers: { Accept: "application/json", "User-Agent": "HerbMind/1.0 (TCM education agent)" },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

// Strip characters that could break out of a search query; keep CJK + latin.
function cleanQuery(q: string): string {
  return q.replace(/[^\p{L}\p{N}\s-]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 120);
}

async function searchEuropePmc(query: string): Promise<WebHit[]> {
  const url = `https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=${encodeURIComponent(query)}&format=json&pageSize=${MAX_HITS}&resultType=core`;
  const data = (await fetchJson(url)) as {
    resultList?: { result?: Array<Record<string, unknown>> };
  } | null;
  const results = data?.resultList?.result || [];
  return results.slice(0, MAX_HITS).map((r) => ({
    title: String(r.title || "Untitled").replace(/\s+/g, " ").slice(0, 200),
    source: `Europe PMC${r.journalInfo ? "" : ""}`,
    year: String(r.pubYear || ""),
    url: r.pmid
      ? `https://pubmed.ncbi.nlm.nih.gov/${r.pmid}/`
      : `https://europepmc.org/article/${String(r.source || "MED")}/${String(r.id || "")}`,
    snippet: String(r.abstractText || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 400),
  })).filter((h) => h.title !== "Untitled");
}

async function searchPubMed(query: string): Promise<WebHit[]> {
  const searchUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&retmode=json&retmax=${MAX_HITS}&term=${encodeURIComponent(query)}`;
  const search = (await fetchJson(searchUrl)) as {
    esearchresult?: { idlist?: string[] };
  } | null;
  const ids = search?.esearchresult?.idlist || [];
  if (!ids.length) return [];
  const summaryUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&retmode=json&id=${ids.join(",")}`;
  const summary = (await fetchJson(summaryUrl)) as {
    result?: Record<string, Record<string, unknown>>;
  } | null;
  if (!summary?.result) return [];
  return ids.map((id) => {
    const r = summary.result?.[id] || {};
    return {
      title: String(r.title || "Untitled").slice(0, 200),
      source: `PubMed${r.fulljournalname ? " · " + String(r.fulljournalname) : ""}`,
      year: String(r.pubdate || "").slice(0, 4),
      url: `https://pubmed.ncbi.nlm.nih.gov/${id}/`,
      snippet: "",
    };
  }).filter((h) => h.title !== "Untitled");
}

export async function webSearch(question: string): Promise<WebHit[]> {
  const query = cleanQuery(question);
  if (query.length < 2) return [];
  // Europe PMC first (has abstracts); PubMed as fallback. Sequential to keep
  // request count low; each call has its own timeout.
  const epmc = await searchEuropePmc(query);
  if (epmc.length) return epmc;
  return searchPubMed(query);
}

export function formatWebContext(hits: WebHit[]): string {
  return hits.map((h, i) =>
    `[W${i + 1}] ${h.title} (${h.source}${h.year ? ", " + h.year : ""}) ${h.url}${h.snippet ? `\nAbstract excerpt: ${h.snippet}` : ""}`
  ).join("\n");
}

// Baidu (百度百科 / 百度学术) boundary:
// Baidu offers no free public database API, and Baike content is copyrighted.
// We therefore do NOT scrape or bulk-copy Baidu content into the knowledge
// base. With smart search on, we only surface an external reference link to
// Baidu Baike search for the user's own reading, clearly labelled as not
// fetched. A real Baidu integration (千帆 / 文心 web-search API) needs a
// BAIDU_SEARCH_API_KEY from Jordan; until then it is not connected.
// Domestic authoritative TCM reference sites (国内中药参考来源):
// None of these offers a free public API, and their content is copyrighted /
// official-publication material, so — same boundary as Baidu — we do NOT
// scrape, copy or bulk-import their content, and never bypass anti-bot
// measures. With smart search on we surface external reference links to
// their homepages for the user's own reading, clearly labelled as not
// fetched. The daily check script only monitors homepage reachability.
export const DOMESTIC_REFERENCES = [
  { name: "国家中医药管理局", nameEn: "National Administration of Traditional Chinese Medicine", url: "https://www.natcm.gov.cn", what: "Official TCM policy, standards and announcements (external reference link only, content not fetched or copied)" },
  { name: "中国中医药网", nameEn: "China TCM Network （中国中医药报）", url: "https://www.cntcm.com.cn", what: "TCM news, policy and industry updates (external reference link only, content not fetched or copied)" },
  { name: "国家药品监督管理局", nameEn: "National Medical Products Administration", url: "https://www.nmpa.gov.cn", what: "Drug / herbal medicine regulation, approvals and safety notices (external reference link only, content not fetched or copied)" },
  { name: "中药材天地网", nameEn: "Zhongyaocai Tiandi Wang (herbal materials market)", url: "https://www.zyctd.com", what: "Herbal materials market prices and trade information (external reference link only, content not fetched or copied)" },
];

export function domesticReferences(question: string): WebHit[] {
  const q = cleanQuery(question);
  if (q.length < 2) return [];
  return DOMESTIC_REFERENCES.map((s) => ({
    title: `${s.name}（参考「${q}」）`,
    source: `${s.name} ${s.nameEn} — ${s.what}`,
    year: "",
    url: s.url,
    snippet: "",
  }));
}

export function baiduReference(question: string): WebHit | null {
  const q = cleanQuery(question);
  if (q.length < 2) return null;
  return {
    title: `百度百科检索：${q}`,
    source: "Baidu Baike 百度百科 (external reference link only, content not fetched or copied)",
    year: "",
    url: `https://baike.baidu.com/search?word=${encodeURIComponent(q)}`,
    snippet: "",
  };
}
