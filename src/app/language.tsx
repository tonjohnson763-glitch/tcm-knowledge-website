"use client";

import { createContext, useCallback, useContext, useEffect, useSyncExternalStore } from "react";

// Site language follows the visitor's browser language by default, matched
// to the closest supported language. A manual language menu lets visitors
// switch to any major world language; the choice is remembered in
// localStorage. Core UI copy is complete in Chinese/English and falls back
// to English for other languages, while chat answers always follow the
// selected language (sent to /api/ask).
export type Lang = string;
export type UiLang = "zh" | "en";

export const LANGUAGES: { code: string; native: string; english: string }[] = [
  { code: "zh", native: "简体中文", english: "Simplified Chinese" },
  { code: "zh-Hant", native: "繁體中文", english: "Traditional Chinese" },
  { code: "en", native: "English", english: "English" },
  { code: "ja", native: "日本語", english: "Japanese" },
  { code: "ko", native: "한국어", english: "Korean" },
  { code: "es", native: "Español", english: "Spanish" },
  { code: "fr", native: "Français", english: "French" },
  { code: "de", native: "Deutsch", english: "German" },
  { code: "pt", native: "Português", english: "Portuguese" },
  { code: "ru", native: "Русский", english: "Russian" },
  { code: "ar", native: "العربية", english: "Arabic" },
  { code: "hi", native: "हिन्दी", english: "Hindi" },
  { code: "th", native: "ไทย", english: "Thai" },
  { code: "vi", native: "Tiếng Việt", english: "Vietnamese" },
  { code: "id", native: "Bahasa Indonesia", english: "Indonesian" },
  { code: "it", native: "Italiano", english: "Italian" },
  { code: "nl", native: "Nederlands", english: "Dutch" },
  { code: "tr", native: "Türkçe", english: "Turkish" },
  { code: "pl", native: "Polski", english: "Polish" },
  { code: "uk", native: "Українська", english: "Ukrainian" },
  { code: "ms", native: "Bahasa Melayu", english: "Malay" },
  { code: "fil", native: "Filipino", english: "Filipino" },
  { code: "bn", native: "বাংলা", english: "Bengali" },
  { code: "ur", native: "اردو", english: "Urdu" },
  { code: "fa", native: "فارسی", english: "Persian" },
  { code: "he", native: "עברית", english: "Hebrew" },
  { code: "sv", native: "Svenska", english: "Swedish" },
  { code: "da", native: "Dansk", english: "Danish" },
  { code: "fi", native: "Suomi", english: "Finnish" },
  { code: "no", native: "Norsk", english: "Norwegian" },
  { code: "cs", native: "Čeština", english: "Czech" },
  { code: "el", native: "Ελληνικά", english: "Greek" },
  { code: "ro", native: "Română", english: "Romanian" },
  { code: "hu", native: "Magyar", english: "Hungarian" },
  { code: "my", native: "မြန်မာ", english: "Burmese" },
  { code: "km", native: "ខ្មែរ", english: "Khmer" },
  { code: "lo", native: "ລາວ", english: "Lao" },
  { code: "ne", native: "नेपाली", english: "Nepali" },
  { code: "si", native: "සිංහල", english: "Sinhala" },
  { code: "ta", native: "தமிழ்", english: "Tamil" },
  { code: "te", native: "తెలుగు", english: "Telugu" },
  { code: "mr", native: "मराठी", english: "Marathi" },
  { code: "sw", native: "Kiswahili", english: "Swahili" },
  { code: "am", native: "አማርኛ", english: "Amharic" },
  { code: "ha", native: "Hausa", english: "Hausa" },
  { code: "yo", native: "Yorùbá", english: "Yoruba" },
  { code: "ig", native: "Igbo", english: "Igbo" },
  { code: "zu", native: "isiZulu", english: "Zulu" },
];

const STORAGE_KEY = "herbmind-language";

export function matchBrowserLanguage(tag: string | undefined): Lang {
  const lower = (tag || "en").toLowerCase();
  if (lower.startsWith("zh")) {
    return /hant|tw|hk|mo/.test(lower) ? "zh-Hant" : "zh";
  }
  const primary = lower.split("-")[0];
  return LANGUAGES.some((l) => l.code === primary) ? primary : "en";
}

const LanguageContext = createContext<{ lang: Lang; uiLang: UiLang; languageName: string; setLang: (l: Lang) => void }>({
  lang: "en",
  uiLang: "en",
  languageName: "English",
  setLang: () => {},
});

export function useLanguage() {
  return useContext(LanguageContext);
}

// External-store pattern (same as notice-bar): the saved/browser language
// is read on the client without setState-in-effect; SSR snapshot is English.
let currentLang: Lang | null = null;
const listeners = new Set<() => void>();

function readInitialLang(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && LANGUAGES.some((l) => l.code === saved)) return saved;
  } catch { /* ignore */ }
  return matchBrowserLanguage(navigator.language);
}

function subscribeLang(onChange: () => void) {
  listeners.add(onChange);
  return () => { listeners.delete(onChange); };
}

function getLangSnapshot(): Lang {
  if (currentLang === null) currentLang = readInitialLang();
  return currentLang;
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const lang = useSyncExternalStore(subscribeLang, getLangSnapshot, () => "en");

  useEffect(() => {
    document.documentElement.lang = lang === "zh" ? "zh-CN" : lang;
    document.documentElement.dir = ["ar", "ur", "fa", "he"].includes(lang) ? "rtl" : "ltr";
  }, [lang]);

  const setLang = useCallback((l: Lang) => {
    currentLang = l;
    try { localStorage.setItem(STORAGE_KEY, l); } catch { /* ignore */ }
    listeners.forEach((fn) => fn());
  }, []);

  const uiLang: UiLang = lang === "zh" || lang === "zh-Hant" ? "zh" : "en";
  const languageName = LANGUAGES.find((l) => l.code === lang)?.english || "English";
  return <LanguageContext.Provider value={{ lang, uiLang, languageName, setLang }}>{children}</LanguageContext.Provider>;
}

export function LanguageToggle({ dark = false }: { dark?: boolean }) {
  const { lang, setLang } = useLanguage();
  return (
    <select
      value={lang}
      onChange={(e) => setLang(e.target.value)}
      aria-label="Language 语言"
      className={dark
        ? "min-h-11 max-w-[8.5rem] rounded-full border border-white/20 bg-[#1c1c1e] px-2.5 text-sm font-semibold text-white/85 sm:max-w-[9.5rem]"
        : "h-9 max-w-[8.5rem] rounded-full border border-white/30 bg-[#243823] px-2.5 text-sm font-semibold text-[#F6F1E4] sm:h-11 sm:max-w-[9.5rem]"}
    >
      {LANGUAGES.map((l) => (
        <option key={l.code} value={l.code}>{l.native}</option>
      ))}
    </select>
  );
}

export const t = {
  nav: {
    home: { zh: "首页", en: "Home" },
    skills: { zh: "技能", en: "Skills" },
    pricing: { zh: "定价", en: "Pricing" },
    chat: { zh: "问答", en: "Chat" },
    brandSub: { zh: "中医药知识", en: "TCM Knowledge" },
  },
  home: {
    heroTitle: {
      zh: "认识 HerbMind —— 你的中医药个人 AI Agent",
      en: "Meet HerbMind — a Personal AI Agent for Traditional Chinese Medicine",
    },
    heroBody: {
      zh: "HerbMind 是拥有自有中医药知识库（3,029 条，来自授权开放数据集与古典医籍）的个人 AI Agent，回答带来源引用，并能记住对话。底层语言模型只是引擎，知识与 Agent 体验才是产品。仅供教育科普：不诊断、不开处方。",
      en: "HerbMind is a personal AI agent with its own curated TCM knowledge base (3,029 entries from licensed open datasets and classical texts), retrieval-augmented answers with cited sources, and conversation memory. The underlying language model is just the engine — the knowledge and the agent experience are the product. Educational only: no diagnosis, no prescriptions.",
    },
    heroCta: { zh: "和 HerbMind 聊聊", en: "Chat with HerbMind" },
    articles: { zh: "篇文章 →", en: "articles →" },
  },
  categoryIntro: {
    theory: { zh: "用通俗语言讲解中医药的核心概念。", en: "The core concepts behind Traditional Chinese Medicine (TCM), explained in plain English." },
    herbs: { zh: "常见中药材，附拼音与拉丁名。仅供科普——不提供剂量与处方。", en: "Well-known Chinese materia medica, with pinyin and Latin names. Educational only — no dosages, no prescriptions." },
    formulas: { zh: "经典方剂与配伍逻辑。仅供教育科普。", en: "Famous herbal formulas and the logic of combining herbs. For education only." },
    acupuncture: { zh: "经络系统与常用穴位。", en: "The channel system and commonly discussed acupoints." },
    wellness: { zh: "中国传统养生保健的日常智慧。", en: "Everyday health-preservation ideas from the Chinese tradition." },
  } as Record<string, { zh: string; en: string }>,
  notice: {
    heading: { zh: "📣 更新通知", en: "📣 Updates" },
    dismiss: { zh: "关闭通知", en: "Dismiss notices" },
    showLess: { zh: "收起", en: "Show less" },
    viewAll: { zh: (n: number) => `查看全部 ${n} 条`, en: (n: number) => `View all ${n} updates` },
  },
  ask: {
    brandSub: { zh: "中医药问答", en: "TCM Chat" },
    menu: { zh: "菜单", en: "Menu" },
    newChat: { zh: "新对话", en: "New chat" },
    drawerSub: { zh: "中医药个人 Agent · 3,029 条知识库", en: "Personal TCM Agent · 3,029-entry knowledge base" },
    home: { zh: "🏠 首页", en: "🏠 Home" },
    skills: { zh: "🌿 中药技能", en: "🌿 Herb Skills" },
    history: { zh: "历史对话", en: "History" },
    clearHistory: { zh: "清除历史", en: "Clear history" },
    welcome: { zh: "嗨！今天想聊些什么？", en: "Hi! What would you like to explore today?" },
    welcomeSub: {
      zh: "用中文或英文提问都可以，回答会引用知识库与实时文献。教育科普，不替代医疗建议。",
      en: "Ask in English or Chinese — answers cite the knowledge base and live literature. Educational only, not medical advice.",
    },
    thinking: { zh: "思考中…", en: "Thinking…" },
    deepThinking: { zh: "深度思考中…", en: "Deep thinking…" },
    liveSources: { zh: "联网来源", en: "Live sources" },
    placeholder: { zh: "发消息给 HerbMind…", en: "Message HerbMind… Ask anything about TCM" },
    deepThink: { zh: "⚛ 深度思考", en: "⚛ Deep think" },
    smartSearch: { zh: "🌐 智能搜索", en: "🌐 Smart search" },
    send: { zh: "发送", en: "Send" },
    footer: { zh: "内容由 AI 生成，仅供教育科普，不替代医疗建议", en: "AI-generated, educational only, not medical advice" },
    remaining: { zh: (n: number) => `今日免费提问剩余 ${n} 次。`, en: (n: number) => `Free questions left today: ${n}.` },
    genericError: { zh: "出错了，请稍后再试。", en: "Something went wrong. Please try again." },
    networkError: { zh: "网络错误，请稍后再试。", en: "Network error. Please try again." },
  },
  skills: {
    title: { zh: "Agent 技能", en: "Agent Skills" },
    titleSub: { zh: "中药技能", en: "Herb Skill" },
    intro: {
      zh: "HerbMind 从授权公开来源学习。自动检查每日运行，新条目先进入待审核队列（Cloudflare D1），人工批准后才上线；Agent 还会每天从 Europe PMC / PubMed 按轮换药材主题提取结构化条目进同一队列。问答可联网检索生物医学文献并标注来源，并提供国内权威中药网站（国家中医药管理局 / 中国中医药网 / 国家药监局 / 中药材天地网）外部链接看实时更新——这些网站无免费公开 API，内容不抓取不复制，每日检查只监测首页可达性。",
      en: "HerbMind learns from licensed public sources. An automated check runs daily and stages any new or changed entries in a pending-review queue (Cloudflare D1) — nothing goes live without human approval. Each day the Agent also extracts structured entries on a rotating herb topic from Europe PMC / PubMed into the same pending queue. The chat can also search live biomedical literature (Europe PMC / PubMed) with sources cited, and surfaces domestic authoritative TCM reference sites as external links for live updates — those sites have no free public API, so their content is never scraped or copied; the daily check only monitors homepage reachability.",
    },
    version: { zh: "版本", en: "Version" },
    liveEntries: { zh: "上线条目", en: "Live entries" },
    knowledgeBuilt: { zh: "知识库构建", en: "Knowledge built" },
    pendingReview: { zh: "待审核", en: "Pending review" },
    autoCheck: { zh: "自动检查", en: "Auto-check" },
    daily: { zh: "每日", en: "Daily" },
    lastChecked: { zh: "上次检查", en: "Last checked" },
    cloudStored: { zh: "云端存储 (D1)", en: "Cloud-stored (D1)" },
    entriesUnit: { zh: "条", en: "entries" },
    cloudPending: { zh: "云端待审核", en: "Cloud pending" },
    lastExtracted: { zh: "上次提取", en: "Last extracted" },
    notYet: { zh: "尚未", en: "not yet" },
    sourcesHeading: { zh: "知识来源（许可证已核对）", en: "Knowledge sources (license-verified)" },
    webHeading: { zh: "联网来源（智能搜索）", en: "Live web sources (smart search)" },
    domesticHeading: { zh: "国内中药参考来源", en: "Domestic TCM reference sources" },
    domesticNote: {
      zh: "仅外部参考链接——无免费公开 API，内容不抓取不复制；每日检查监测首页可达性。",
      en: "External reference links only — no free public API, content not fetched or copied. Homepage reachability is monitored by the daily check.",
    },
  },
};
