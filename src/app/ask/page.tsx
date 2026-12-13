"use client";
import { useEffect, useState } from "react";
import { disclaimerEn } from "@/lib/content";

type Msg = { role: "user" | "assistant"; text: string };

export default function AskPage() {
  const [input, setInput] = useState("");
  const [msgs, setMsgs] = useState<Msg[]>(() => {
    if (typeof window === "undefined") return [];
    try { return JSON.parse(localStorage.getItem("herbmind-history") || "[]"); } catch { return []; }
  });
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  // Conversation history is kept in this browser (localStorage): simple,
  // no account needed. Clear it any time with the button below.
  useEffect(() => {
    try { localStorage.setItem("herbmind-history", JSON.stringify(msgs.slice(-40))); } catch {}
  }, [msgs]);

  async function send() {
    const q = input.trim();
    if (!q || busy) return;
    setBusy(true); setNote("");
    setMsgs((m) => [...m, { role: "user", text: q }]);
    setInput("");
    try {
      const res = await fetch("/api/ask", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question: q, history: msgs.slice(-8).map((m) => ({ role: m.role, content: m.text })) }) });
      const data = await res.json();
      if (data.demo) setNote(data.message);
      else if (data.answer) setMsgs((m) => [...m, { role: "assistant", text: data.answer }]);
      else setNote(data.error || "Something went wrong. Please try again.");
      if (typeof data.remaining === "number") setNote((n) => `${n} Free questions left today: ${data.remaining}.`.trim());
    } catch {
      setNote("Network error. Please try again.");
    } finally { setBusy(false); }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold">Chat with HerbMind <span className="text-base font-normal text-[#8a7a52]">中医药问答</span></h1>
      <p className="mt-2 text-sm text-[#5a6650]">Your personal TCM agent. Ask in English or Chinese — answers follow your language, cite knowledge-base sources, and remember this conversation (stored only in your browser). Educational information only; guests get a limited number of free questions per day.</p>
      <div className="mt-4 space-y-3">
        {msgs.map((m, i) => (
          <div key={i} className={m.role === "user" ? "ml-auto max-w-[85%] rounded-2xl bg-[#2e4228] px-4 py-3 text-sm text-[#f7f3ea]" : "mr-auto max-w-[92%] whitespace-pre-wrap rounded-2xl border border-[#d8cfb8] bg-white/80 px-4 py-3 text-sm leading-relaxed"}>
            {m.text}
          </div>
        ))}
      </div>
      {note && <p className="mt-3 rounded-lg bg-[#efe8d8] px-3 py-2 text-sm text-[#7a4a2b]">{note}</p>}
      <div className="mt-4 flex gap-2">
        <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") send(); }}
          placeholder="e.g. What is Qi in Traditional Chinese Medicine?" maxLength={500}
          className="flex-1 rounded-full border border-[#c9bc97] bg-white px-4 py-2 text-sm outline-none focus:border-[#b5533c]" />
        <button onClick={send} disabled={busy} className="rounded-full bg-[#b5533c] px-5 py-2 text-sm font-semibold text-white disabled:opacity-50">{busy ? "Thinking…" : "Ask"}</button>
      </div>
      {msgs.length > 0 && <button onClick={() => setMsgs([])} className="mt-3 text-xs font-semibold text-[#b5533c] underline">Clear conversation history</button>}
      <p className="mt-4 text-xs leading-relaxed text-[#5a6650]">{disclaimerEn}</p>
    </div>
  );
}
