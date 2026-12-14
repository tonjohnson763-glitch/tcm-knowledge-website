import { NextRequest, NextResponse } from "next/server";
import { retrieve, formatContext } from "@/lib/retrieval";
import { webSearch, formatWebContext, baiduReference, domesticReferences } from "@/lib/web-search";

export const dynamic = "force-dynamic";

// Guest rate limit: per-IP daily counter kept in Worker isolate memory.
// Limitation: counters reset when the isolate recycles and are not shared
// across isolates/regions, so this is a soft anti-abuse limit, not a hard
// quota. Move to D1/KV for strict enforcement before charging users.
const DAILY_LIMIT = 5;
const counters = new Map<string, { day: string; count: number }>();

function checkLimit(ip: string): { allowed: boolean; remaining: number } {
  const day = new Date().toISOString().slice(0, 10);
  const entry = counters.get(ip);
  if (!entry || entry.day !== day) {
    counters.set(ip, { day, count: 1 });
    return { allowed: true, remaining: DAILY_LIMIT - 1 };
  }
  if (entry.count >= DAILY_LIMIT) return { allowed: false, remaining: 0 };
  entry.count += 1;
  return { allowed: true, remaining: DAILY_LIMIT - entry.count };
}

const SYSTEM_PROMPT = `You are a Traditional Chinese Medicine (TCM) education assistant for an international audience.
Rules:
- Answer in the site language specified below, even if the question is written in another language, unless the user explicitly asks for a different answer language. Write the disclaimer in that same language too.
- Educational information only. Never diagnose, never prescribe, never recommend dosages or specific treatment plans for an individual.
- Distinguish traditional TCM theory from modern scientific evidence; note uncertainty and known herb-drug interactions where relevant.
- If the user describes emergency symptoms (chest pain, vomiting blood, black stools, difficulty breathing, stroke signs, severe allergic reaction), tell them to seek emergency care immediately and do not offer TCM treatment advice for it.
- Encourage consulting a qualified healthcare professional for personal health concerns.
- End every answer with a short disclaimer that this is educational information, not medical advice.
- Keep answers clear and concise, suitable for lay readers. Herb names: give English, pinyin and Latin name where helpful.`;

export async function POST(req: NextRequest) {
  let question = "";
  let history: { role: string; content: string }[] = [];
  let smartSearch = false;
  let deepThink = false;
  let language = "en";
  let languageName = "English";
  try {
    const body = await req.json();
    question = String(body?.question || "").trim().slice(0, 500);
    if (typeof body?.language === "string" && /^[a-zA-Z-]{2,12}$/.test(body.language)) language = body.language;
    if (typeof body?.languageName === "string" && body.languageName.length <= 40) languageName = body.languageName.replace(/[^a-zA-Z ()-]/g, "");
    smartSearch = body?.smartSearch === true;
    deepThink = body?.deepThink === true;
    if (Array.isArray(body?.history)) {
      history = body.history.slice(-8)
        .filter((m: { role?: string; content?: string }) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
        .map((m: { role: string; content: string }) => ({ role: m.role, content: m.content.slice(0, 1500) }));
    }
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  if (!question) return NextResponse.json({ error: "Please enter a question." }, { status: 400 });

  const ip = req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const { allowed, remaining } = checkLimit(ip);
  if (!allowed) {
    return NextResponse.json({ error: "Daily free question limit reached. Please come back tomorrow.", remaining: 0 }, { status: 429 });
  }

  const webHits = smartSearch ? await webSearch(question) : [];
  const baiduRef = smartSearch ? baiduReference(question) : null;
  const domesticRefs = smartSearch ? domesticReferences(question) : [];
  const webSources = [...webHits, ...(baiduRef ? [baiduRef] : []), ...domesticRefs].map((h) => ({ name: h.title, source: h.source, url: h.url, year: h.year }));

  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) {
    return NextResponse.json({
      demo: true,
      message: language.startsWith("zh")
        ? (smartSearch
          ? "演示模式：Agent 引擎尚未连接（未配置 DEEPSEEK_API_KEY）。联网文献检索已运行，来源见下方；知识库检索也已启用。"
          : "演示模式：Agent 引擎尚未连接（未配置 DEEPSEEK_API_KEY）。知识库检索已启用，可先浏览分类文章。")
        : (smartSearch
          ? "Demo mode: the Agent engine is not connected yet (DEEPSEEK_API_KEY not configured). Live literature search ran — see sources below; knowledge-base retrieval is also active."
          : "Demo mode: the Agent engine is not connected yet (DEEPSEEK_API_KEY not configured). Knowledge-base retrieval is active; browse the category articles meanwhile."),
      remaining,
      sources: retrieve(question).map((h) => ({ name: h.nameEn || h.nameZh, source: h.source })),
      webSources,
    });
  }

  const hits = retrieve(question);
  const webBlock = webHits.length
    ? `\n\nLive literature search results (Europe PMC / PubMed; cite them as [W1], [W2]... with the link; distinguish study evidence from traditional theory and note study limits):\n${formatWebContext(webHits)}`
    : smartSearch ? "\n\nLive literature search found no directly relevant papers; say so briefly." : "";
  const contextBlock = hits.length
    ? `\n\nKnowledge base excerpts retrieved for this question (cite them as [1], [2]... and name the source; if they do not answer the question, say so and answer from general educational knowledge):\n${formatContext(hits)}`
    : "\n\nNo knowledge base entries matched this question; answer from general educational knowledge and say the knowledge base had no direct match.";
  try {
    const res = await fetch("https://api.deepseek.com/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: deepThink ? "deepseek-v4-pro" : (process.env.DEEPSEEK_MODEL || "deepseek-flash"),
        messages: [
          { role: "system", content: SYSTEM_PROMPT + `\n- Site language: ${languageName} (${language}). Answer in ${languageName}.` + contextBlock + webBlock },
          ...history,
          { role: "user", content: question },
        ],
        max_tokens: 900,
      }),
    });
    if (!res.ok) {
      const status = res.status;
      const msg = status === 402 ? "AI balance insufficient. Please try later."
        : status === 401 || status === 403 ? "AI service configuration error."
        : status === 429 ? "AI service is busy. Please try again shortly."
        : "AI service error. Please try again later.";
      return NextResponse.json({ error: msg, remaining }, { status: 502 });
    }
    const data = await res.json();
    const answer = data?.choices?.[0]?.message?.content?.trim();
    if (!answer) return NextResponse.json({ error: "Empty AI response. Please try again.", remaining }, { status: 502 });
    return NextResponse.json({ answer, language, remaining, sources: hits.map((h) => ({ name: h.nameEn || h.nameZh, source: h.source })), webSources });
  } catch {
    return NextResponse.json({ error: "Network error reaching the AI service.", remaining }, { status: 502 });
  }
}
