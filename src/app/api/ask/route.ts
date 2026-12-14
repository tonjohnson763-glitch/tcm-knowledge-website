import { NextRequest, NextResponse } from "next/server";
import { retrieve, formatContext } from "@/lib/retrieval";
import { webSearch, formatWebContext, baiduReference, domesticReferences } from "@/lib/web-search";
import { CREDIT_COST_DEEP_THINK, CREDIT_COST_STANDARD, FREE_DAILY_QUESTIONS, refundCredits, spendCredits, validAccountId } from "@/lib/credits";

export const dynamic = "force-dynamic";

// Guest rate limit: per-IP daily counter kept in Worker isolate memory.
// Limitation: counters reset when the isolate recycles and are not shared
// across isolates/regions, so this is a soft anti-abuse limit, not a hard
// quota. Move to D1/KV for strict enforcement before charging users.
const DAILY_LIMIT = FREE_DAILY_QUESTIONS;
const counters = new Map<string, { day: string; count: number }>();

// Free quota first; beyond it, credits are spent (see lib/credits.ts).
function peekLimit(ip: string): { freeAvailable: boolean; remaining: number } {
  const day = new Date().toISOString().slice(0, 10);
  const entry = counters.get(ip);
  if (!entry || entry.day !== day) return { freeAvailable: true, remaining: DAILY_LIMIT };
  return { freeAvailable: entry.count < DAILY_LIMIT, remaining: Math.max(0, DAILY_LIMIT - entry.count) };
}

function consumeFree(ip: string): number {
  const day = new Date().toISOString().slice(0, 10);
  const entry = counters.get(ip);
  if (!entry || entry.day !== day) {
    counters.set(ip, { day, count: 1 });
    return DAILY_LIMIT - 1;
  }
  entry.count += 1;
  return Math.max(0, DAILY_LIMIT - entry.count);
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
  let accountId = "";
  try {
    const body = await req.json();
    question = String(body?.question || "").trim().slice(0, 500);
    if (typeof body?.language === "string" && /^[a-zA-Z-]{2,12}$/.test(body.language)) language = body.language;
    if (typeof body?.languageName === "string" && body.languageName.length <= 40) languageName = body.languageName.replace(/[^a-zA-Z ()-]/g, "");
    smartSearch = body?.smartSearch === true;
    deepThink = body?.deepThink === true;
    if (validAccountId(body?.accountId)) accountId = body.accountId;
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
  const apiKey = process.env.DEEPSEEK_API_KEY;
  const demo = !apiKey;
  const cost = deepThink ? CREDIT_COST_DEEP_THINK : CREDIT_COST_STANDARD;
  let remaining = 0;
  let creditsSpent = 0;
  let creditBalance: number | null = null;
  const peek = peekLimit(ip);
  if (peek.freeAvailable) {
    remaining = consumeFree(ip);
  } else if (demo) {
    // Demo mode: credits are never deducted (explicitly labelled in reply).
    remaining = 0;
  } else if (accountId) {
    const spent = await spendCredits(accountId, cost, deepThink ? "ask_deep_think" : "ask_standard");
    creditBalance = spent.balance;
    if (!spent.ok) {
      return NextResponse.json({
        error: language.startsWith("zh")
          ? "今日免费提问已用完，积分不足。可在定价页兑换积分，或明天再来。"
          : "Daily free questions used up and not enough credits. Redeem credits on the pricing page, or come back tomorrow.",
        remaining: 0, credits: { cost, balance: creditBalance }, pricingUrl: "/pricing",
      }, { status: 429 });
    }
    creditsSpent = cost;
  } else {
    return NextResponse.json({ error: "Daily free question limit reached. Please come back tomorrow.", remaining: 0, pricingUrl: "/pricing" }, { status: 429 });
  }

  const webHits = smartSearch ? await webSearch(question) : [];
  const baiduRef = smartSearch ? baiduReference(question) : null;
  const domesticRefs = smartSearch ? domesticReferences(question) : [];
  const webSources = [...webHits, ...(baiduRef ? [baiduRef] : []), ...domesticRefs].map((h) => ({ name: h.title, source: h.source, url: h.url, year: h.year }));

  if (demo) {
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
      credits: { cost, deducted: 0, demo: true },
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
      if (creditsSpent && accountId) await refundCredits(accountId, creditsSpent, "refund_ai_error");
      return NextResponse.json({ error: msg, remaining }, { status: 502 });
    }
    const data = await res.json();
    const answer = data?.choices?.[0]?.message?.content?.trim();
    if (!answer) {
      if (creditsSpent && accountId) await refundCredits(accountId, creditsSpent, "refund_empty_response");
      return NextResponse.json({ error: "Empty AI response. Please try again.", remaining }, { status: 502 });
    }
    return NextResponse.json({ answer, language, remaining, credits: { cost, deducted: creditsSpent, balance: creditBalance }, sources: hits.map((h) => ({ name: h.nameEn || h.nameZh, source: h.source })), webSources });
  } catch {
    if (creditsSpent && accountId) await refundCredits(accountId, creditsSpent, "refund_network_error");
    return NextResponse.json({ error: "Network error reaching the AI service.", remaining }, { status: 502 });
  }
}
