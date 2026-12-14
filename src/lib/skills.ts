import kb from "./knowledge.json";
import pending from "./pending-updates.json";
import { DOMESTIC_REFERENCES } from "./web-search";

// "Herb skill" module: the Agent's TCM knowledge packaged as a versioned
// skill that auto-checks licensed public sources daily (GitHub Actions) and
// stages updates for human review. Live entries never change automatically.
export const herbSkill = {
  id: "tcm-herb-knowledge",
  name: "TCM Herb Knowledge 中药知识技能",
  version: "1.2.0",
  entries: (kb as { entries: unknown[] }).entries.length,
  generated: (kb as { generated?: string }).generated || "unknown",
  updateFrequency: "daily",
  pendingCount: (pending as { pendingCount?: number }).pendingCount || 0,
  lastChecked: (pending as { checkedAt?: string | null }).checkedAt || null,
  sources: [
    { repo: "ZhenruiWeng/tcm-herb-toxicity-dataset", license: "Apache-2.0", entries: 229, what: "Herbs: names, properties, meridians, traditional function, toxicity label (no dosages)" },
    { repo: "Elwyn921/Acu361", license: "CC-BY-SA-4.0", entries: 361, what: "WHO standard acupoints: code, pinyin, Chinese name, meridian" },
    { repo: "lm203688/tcm-mkg", license: "MIT", entries: 365, what: "《神农本草经》 classical herb entries (public-domain text, historical record)" },
    { repo: "zh.wikisource.org", url: "https://zh.wikisource.org", license: "Public domain texts, Wikisource CC BY-SA transcription", entries: 2055, what: "Classical texts: 《黄帝内经》88, 《难经》81, 《食疗本草》229, 《伤寒论》21, 《金匮要略》25, 《针灸甲乙经》34, 《本草纲目》1,577 (historical record, dosages stripped)" },
  ],
  webSources: [
    { name: "Europe PMC", url: "https://europepmc.org", what: "Live biomedical literature search (smart search)" },
    { name: "PubMed (NCBI)", url: "https://pubmed.ncbi.nlm.nih.gov", what: "Live literature search fallback (smart search)" },
    { name: "百度百科 Baidu Baike", url: "https://baike.baidu.com", what: "External reference link only — Baidu has no free public database API and Baike content is copyrighted, so nothing is scraped or bulk-copied into the knowledge base. Real Baidu search integration needs a 千帆/文心 API key (BAIDU_SEARCH_API_KEY, not yet provided)." },
  ],
  // Domestic authoritative TCM sites Jordan asked to reference for live
  // updates. No free public API; external reference links only, homepage
  // reachability monitored by the daily check. Nothing is scraped/copied.
  domesticSources: DOMESTIC_REFERENCES.map((s) => ({
    name: `${s.name} ${s.nameEn}`,
    url: s.url,
    what: s.what,
  })),
};
