"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { KB_ENTRIES_LABEL, disclaimerEn, disclaimerZh } from "@/lib/content";
import { LanguageToggle, t, useLanguage } from "../language";
import { getAccountId } from "../account";

type Msg = { role: "user" | "assistant"; text: string; locked?: boolean };
type WebSource = { name: string; source: string; url: string; year?: string };

const SUGGESTIONS = [
  { zh: "黄芪有什么作用？", en: "What is astragalus (huang qi) used for?" },
  { zh: "中医说的「气」是什么？", en: "What is Qi in Traditional Chinese Medicine?" },
  { zh: "合谷穴在哪里？", en: "Where is the Hegu (LI4) acupoint?" },
  { zh: "《本草纲目》里怎么说人参？", en: "What does Bencao Gangmu say about ginseng?" },
];

export default function AskPage() {
  const { lang, uiLang, languageName } = useLanguage();
  const a = t.ask;
  const [input, setInput] = useState("");
  const [msgs, setMsgs] = useState<Msg[]>(() => {
    if (typeof window === "undefined") return [];
    try { return JSON.parse(localStorage.getItem("herbmind-history") || "[]"); } catch { return []; }
  });
  const [busy, setBusy] = useState(false);
  const [smartSearch, setSmartSearch] = useState(true);
  const [deepThink, setDeepThink] = useState(false);
  const [webSources, setWebSources] = useState<WebSource[]>([]);
  const [note, setNote] = useState("");
  const [drawer, setDrawer] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Conversation history is kept in this browser (localStorage): simple,
  // no account needed. Clear it any time with the new-chat button.
  useEffect(() => {
    try { localStorage.setItem("herbmind-history", JSON.stringify(msgs.slice(-40))); } catch {}
  }, [msgs]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, busy, note, webSources]);

  function newChat() {
    setMsgs([]); setNote(""); setWebSources([]); setInput(""); setDrawer(false);
    inputRef.current?.focus();
  }

  async function send(text?: string) {
    const q = (text ?? input).trim();
    if (!q || busy) return;
    setBusy(true); setNote("");
    setMsgs((m) => [...m, { role: "user", text: q }]);
    setInput("");
    try {
      const res = await fetch("/api/ask", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question: q, smartSearch, deepThink, language: lang, languageName, accountId: getAccountId(), history: msgs.slice(-8).map((m) => ({ role: m.role, content: m.text })) }) });
      const data = await res.json();
      setWebSources(Array.isArray(data.webSources) ? data.webSources : []);
      if (data.answer) setMsgs((m) => [...m, { role: "assistant", text: data.answer, locked: data.locked === true }]);
      if (data.demo) setNote(data.message);
      else setNote(data.error || a.genericError[uiLang]);
      if (typeof data.remaining === "number") setNote((n) => `${n} ${a.remaining[uiLang](data.remaining)}`.trim());
      if (data.credits?.deducted) setNote((n) => `${n} ${uiLang === "zh" ? `已扣 ${data.credits.deducted} 积分，余额 ${data.credits.balance}。` : `Used ${data.credits.deducted} credits, balance ${data.credits.balance}.`}`.trim());
    } catch {
      setNote(a.networkError[uiLang]);
    } finally { setBusy(false); }
  }

  const capsule = (on: boolean) =>
    on
      ? "flex min-h-11 shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-[#4d6bfe]/60 bg-[#4d6bfe]/15 px-3.5 text-sm font-medium text-[#8fb0ff]"
      : "flex min-h-11 shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-white/15 bg-white/5 px-3.5 text-sm text-white/70";

  return (
    <div className="fixed inset-0 z-50 flex h-dvh flex-col overflow-x-clip bg-black font-sans text-white">
      {/* Top bar */}
      <header className="flex items-center justify-between gap-2 px-3 pb-2 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-4">
        <button onClick={() => setDrawer(true)} aria-label={a.menu[uiLang]} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white/85 hover:bg-white/10">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
        </button>
        <div className="flex min-w-0 items-center gap-2 text-[15px] font-medium text-white/90">HerbMind <span className="hidden text-white/50 sm:inline">{a.brandSub[uiLang]}</span><LanguageToggle dark /></div>
        <button onClick={newChat} aria-label={a.newChat[uiLang]} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white/85 hover:bg-white/10">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg>
        </button>
      </header>

      {/* Drawer */}
      {drawer && (
        <div className="fixed inset-0 z-[60]">
          <div className="absolute inset-0 bg-black/60" onClick={() => setDrawer(false)} />
          <aside className="absolute left-0 top-0 flex h-full w-72 max-w-[85vw] flex-col bg-[#171717] p-4">
            <div className="text-lg font-bold">HerbMind</div>
            <p className="mt-1 text-xs text-white/50">{a.drawerSub[uiLang](KB_ENTRIES_LABEL)}</p>
            <button onClick={newChat} className="mt-5 min-h-11 rounded-full bg-[#4d6bfe] px-4 text-sm font-semibold text-white">＋ {a.newChat[uiLang]}</button>
            <nav className="mt-6 space-y-1 text-sm">
              <Link href="/" className="flex min-h-11 items-center rounded-lg px-3 hover:bg-white/10">{a.home[uiLang]}</Link>
              <Link href="/skills" className="flex min-h-11 items-center rounded-lg px-3 hover:bg-white/10">{a.skills[uiLang]}</Link>
              <Link href="/pricing" className="flex min-h-11 items-center rounded-lg px-3 hover:bg-white/10">{uiLang === "zh" ? "💳 定价与积分" : "💳 Pricing & credits"}</Link>
            </nav>
            {msgs.length > 0 && (
              <div className="mt-6 min-h-0 flex-1 overflow-y-auto">
                <p className="px-3 text-xs text-white/40">{a.history[uiLang]}</p>
                <p className="mt-2 truncate rounded-lg bg-white/5 px-3 py-2.5 text-sm text-white/80">{msgs.find((m) => m.role === "user")?.text}</p>
                <button onClick={newChat} className="mt-3 px-3 text-xs font-semibold text-[#ff8a75] underline">{a.clearHistory[uiLang]}</button>
              </div>
            )}
            <p className="mt-auto pt-4 text-[11px] leading-relaxed text-white/40">{uiLang === "zh" ? disclaimerZh : disclaimerEn}</p>
          </aside>
        </div>
      )}

      {/* Messages / welcome */}
      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto px-4">
        <div className="mx-auto w-full max-w-[760px] pb-4">
          {msgs.length === 0 ? (
            <div className="flex flex-col items-center pt-[16vh] text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#4d6bfe]/15 text-3xl">🌿</div>
              <h1 className="mt-5 text-[26px] font-semibold">{a.welcome[uiLang]}</h1>
<p className="mt-2 max-w-md text-sm leading-relaxed text-white/50">{a.welcomeSub[uiLang]}</p>
              <p className="mt-3 max-w-md rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-xs leading-relaxed text-white/60">{uiLang === "zh" ? "每天 1 次免费预览（要点+框架+来源）。安全与急症提示永远免费展示，不会被锁定。当前为演示模式，不扣费。回答会标注来源与证据类型，待审核内容不会进入回答。" : "1 free preview a day (key points, outline & sources). Safety and emergency guidance is always shown free — never locked. Demo mode: nothing is charged. Answers label sources and evidence type; pending-review content never enters answers."}</p>
              <div className="mt-8 grid w-full max-w-xl grid-cols-1 gap-2.5 sm:grid-cols-2">
                {SUGGESTIONS.map((s) => (
                  <button key={s.zh} onClick={() => send(uiLang === "zh" ? s.zh : s.en)} disabled={busy}
                    className="min-h-11 rounded-2xl border border-white/10 bg-[#1c1c1e] px-4 py-3.5 text-left hover:border-white/25 disabled:opacity-50">
                    <span className="block text-sm text-white/90">{uiLang === "zh" ? s.zh : s.en}</span>
                    <span className="mt-0.5 block text-sm text-white/40">{uiLang === "zh" ? s.en : s.zh}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-5 pt-2">
              {msgs.map((m, i) => (
                m.role === "user" ? (
                  <div key={i} className="flex justify-end">
                    <div className="max-w-[85%] whitespace-pre-wrap break-words rounded-3xl bg-[#2c2c2e] px-4 py-3 text-base leading-[1.7] sm:max-w-[75%]">{m.text}</div>
                  </div>
                ) : (
                  <div key={i} className="flex gap-3">
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#4d6bfe]/15 text-base">🌿</div>
                    <div className="min-w-0 flex-1 pt-1">
                      <div className="whitespace-pre-wrap break-words text-base leading-[1.7] text-white/90">{m.text}</div>
                      {m.locked && (
                        <div className="mt-3 rounded-2xl border border-[#4d6bfe]/40 bg-[#4d6bfe]/10 px-4 py-3">
                          <p className="text-sm font-semibold text-white/90">🔒 {uiLang === "zh" ? "完整详细科普答案已锁定" : "Full detailed educational answer locked"}</p>
                          <p className="mt-1 text-xs leading-relaxed text-white/55">{uiLang === "zh" ? "按次付费解锁，无月卡、无订阅、无自动续费。锁定的是详细科普内容；安全与急症提示始终免费。" : "Unlock pay-per-use — no monthly plan, subscription or auto-renewal. Only detailed educational content is locked; safety and emergency guidance stays free."}</p>
                          <Link href="/pricing" className="mt-2.5 inline-flex min-h-11 w-full items-center justify-center rounded-full bg-[#4d6bfe] px-4 text-sm font-semibold text-white sm:w-auto">{uiLang === "zh" ? "解锁完整答案" : "Unlock full answer"}</Link>
                        </div>
                      )}
                    </div>
                  </div>
                )
              ))}
              {busy && (
                <div className="flex gap-3">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#4d6bfe]/15 text-base">🌿</div>
                  <p className="pt-1.5 text-sm text-white/50">{deepThink ? a.deepThinking[uiLang] : a.thinking[uiLang]}</p>
                </div>
              )}
            </div>
          )}

          {note && <p className="mx-auto mt-4 max-w-xl rounded-2xl border border-[#b5533c]/40 bg-[#b5533c]/10 px-4 py-3 text-sm leading-relaxed text-[#ffb59f]">{note}</p>}
          {webSources.length > 0 && (
            <div className="mt-4 rounded-2xl border border-white/10 bg-[#1c1c1e] px-4 py-3 text-sm">
              <p className="font-semibold text-white/60">{a.liveSources[uiLang]} <span className="ml-1 rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-normal">{uiLang === "zh" ? "证据：联网文献" : "Evidence: live literature"}</span></p>
              <ul className="mt-1.5 space-y-1.5">
                {webSources.map((w, i) => (
                  <li key={i} className="leading-relaxed">[W{i + 1}] <a className="inline-flex min-h-11 items-center break-all text-[#8fb0ff] underline" href={w.url} target="_blank" rel="noreferrer">{w.name}</a> <span className="text-white/40">{w.source}{w.year ? ` · ${w.year}` : ""}</span></li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Composer */}
      <div className="px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-1 sm:px-4">
        <div className="mx-auto w-full max-w-[760px]">
          <div className="rounded-[28px] border border-white/10 bg-[#1c1c1e] px-4 pb-3 pt-3.5 shadow-lg">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
              placeholder={a.placeholder[uiLang]}
              maxLength={500}
              rows={2}
              className="max-h-36 w-full resize-none bg-transparent text-base leading-relaxed text-white outline-none placeholder:text-white/35"
            />
            <div className="mt-1.5 flex items-center gap-2 overflow-x-auto pb-0.5">
              <button onClick={() => setDeepThink((v) => !v)} aria-pressed={deepThink} className={capsule(deepThink)}>
                {a.deepThink[uiLang]}
              </button>
              <button onClick={() => setSmartSearch((v) => !v)} aria-pressed={smartSearch} className={capsule(smartSearch)}>
                {a.smartSearch[uiLang]}
              </button>
              <div className="flex-1" />
              <button onClick={() => send()} disabled={busy || !input.trim()} aria-label={a.send[uiLang]}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#4d6bfe] text-white disabled:bg-white/15 disabled:text-white/40">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5M5 12l7-7 7 7" /></svg>
              </button>
            </div>
          </div>
          <p className="mt-2 text-center text-[11px] text-white/35">{a.footer[uiLang]}</p>
        </div>
      </div>
    </div>
  );
}
