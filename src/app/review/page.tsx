"use client";
import { useCallback, useEffect, useState } from "react";

// Admin-only pending-review queue. The management passcode (EXTRACT_SECRET)
// is kept in sessionStorage for this tab only and sent as a header; the API
// returns nothing without it, so visitors see no extracted content.
type Entry = {
  id: number; title: string; summary: string; source: string; sourceUrl: string;
  license: string; topic: string; extractedAt: string; reviewStatus: string;
};

const KEY = "herbmind-review-secret";

export default function ReviewPage() {
  const [secret, setSecret] = useState(() => (typeof window === "undefined" ? "" : sessionStorage.getItem(KEY) || ""));
  const [input, setInput] = useState("");
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [status, setStatus] = useState("pending");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async (sec: string, st: string) => {
    setBusy(true); setNote("");
    try {
      const res = await fetch(`/api/review?status=${st}`, { headers: { "x-extract-secret": sec } });
      const data = await res.json();
      if (!res.ok) {
        setEntries(null);
        setNote(res.status === 401 ? "口令不对 / Wrong passcode." : data.error || "加载失败 / Failed to load.");
        if (res.status === 401) { sessionStorage.removeItem(KEY); setSecret(""); }
        return;
      }
      setEntries(Array.isArray(data.entries) ? data.entries : []);
    } catch {
      setNote("网络错误 / Network error.");
    } finally { setBusy(false); }
  }, []);

  useEffect(() => {
    // Load whenever the passcode or status filter changes.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (secret) load(secret, status);
  }, [secret, status, load]);

  function unlock() {
    const sec = input.trim();
    if (!sec) return;
    sessionStorage.setItem(KEY, sec);
    setSecret(sec); setInput("");
  }

  function lock() {
    sessionStorage.removeItem(KEY);
    setSecret(""); setEntries(null);
  }

  async function act(id: number, action: "approve" | "reject") {
    setBusy(true);
    try {
      const res = await fetch("/api/review", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-extract-secret": secret },
        body: JSON.stringify({ id, action }),
      });
      const data = await res.json();
      if (!res.ok) setNote(data.error || "操作失败 / Action failed.");
      else setEntries((list) => (list || []).filter((e) => e.id !== id));
    } catch {
      setNote("网络错误 / Network error.");
    } finally { setBusy(false); }
  }

  if (!secret || entries === null) {
    return (
      <div className="mx-auto max-w-sm">
        <h1 className="text-2xl font-bold">Review queue <span className="text-base font-normal text-[#8a7a52]">待审核</span></h1>
        <p className="mt-2 text-sm text-[#5a6650]">
          管理员页面，输入管理口令查看云端待审核条目。访客无法查看内容。
          <br />Admin only. Enter the management passcode to view pending entries.
        </p>
        <div className="mt-4 flex gap-2">
          <input
            type="password" value={input} onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") unlock(); }}
            placeholder="管理口令 / Passcode"
            className="min-w-0 flex-1 rounded-xl border border-[#d8cfb8] bg-white px-3 py-2 text-sm"
          />
          <button onClick={unlock} disabled={busy} className="rounded-xl bg-[#b5533c] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
            进入
          </button>
        </div>
        {note && <p className="mt-3 text-sm text-[#b5533c]">{note}</p>}
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">Review queue <span className="text-base font-normal text-[#8a7a52]">待审核</span></h1>
        <button onClick={lock} className="rounded-full border border-[#d8cfb8] px-3 py-1 text-xs">退出 / Lock</button>
      </div>
      <p className="mt-2 text-sm text-[#5a6650]">
        批准只标记为已批准，暂不自动并入正式知识库，需人工合并后才对外引用。
        <br />Approving marks an entry approved; it is not merged into the live knowledge base automatically.
      </p>
      <div className="mt-4 flex gap-2 text-sm">
        {[["pending", "待审核"], ["approved", "已批准"], ["rejected", "已拒绝"], ["all", "全部"]].map(([v, label]) => (
          <button
            key={v}
            onClick={() => setStatus(v)}
            className={`rounded-full px-3 py-1 ${status === v ? "bg-[#22301f] font-semibold text-[#f7f3ea]" : "border border-[#d8cfb8] bg-white/70"}`}
          >{label}</button>
        ))}
        <button onClick={() => load(secret, status)} disabled={busy} className="rounded-full border border-[#d8cfb8] bg-white/70 px-3 py-1 disabled:opacity-50">刷新</button>
      </div>
      {note && <p className="mt-3 text-sm text-[#b5533c]">{note}</p>}
      {entries.length === 0 && <p className="mt-6 text-sm text-[#5a6650]">暂无条目 / No entries.</p>}
      <ul className="mt-4 space-y-3">
        {entries.map((e) => (
          <li key={e.id} className="rounded-2xl border border-[#d8cfb8] bg-white/80 p-4">
            <p className="font-semibold leading-snug">{e.title}</p>
            {e.summary && <p className="mt-2 text-sm leading-relaxed text-[#3d4a38]">{e.summary}</p>}
            <p className="mt-2 text-xs text-[#8a7a52]">
              {e.source} · {e.topic} · {e.extractedAt ? e.extractedAt.slice(0, 10) : ""} · {e.reviewStatus}
            </p>
            {e.sourceUrl && (
              <a href={e.sourceUrl} target="_blank" rel="noreferrer" className="mt-1 block break-all text-xs text-[#b5533c] underline">{e.sourceUrl}</a>
            )}
            {e.reviewStatus === "pending" && (
              <div className="mt-3 flex gap-2">
                <button onClick={() => act(e.id, "approve")} disabled={busy} className="rounded-xl bg-[#22301f] px-4 py-2 text-sm font-semibold text-[#f7f3ea] disabled:opacity-50">批准 Approve</button>
                <button onClick={() => act(e.id, "reject")} disabled={busy} className="rounded-xl border border-[#b5533c] px-4 py-2 text-sm font-semibold text-[#b5533c] disabled:opacity-50">拒绝 Reject</button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
