"use client";

import { useState, useSyncExternalStore } from "react";
import noticesData from "@/lib/notices.json";

type Notice = {
  id: string;
  date: string;
  titleEn: string;
  titleZh: string;
  bodyEn: string;
  bodyZh: string;
};

const notices = (noticesData as { notices: Notice[] }).notices;
const STORAGE_KEY = "herbmind-notice-dismissed";

// Homepage update notice bar. Data lives in src/lib/notices.json so patrol /
// maintenance can prepend new updates without touching components.
// Dismissal is remembered per latest notice id in the visitor's browser.
function subscribeDismissed(onChange: () => void) {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

export default function NoticeBar() {
  const [expanded, setExpanded] = useState(false);
  const [dismissedNow, setDismissedNow] = useState(false);
  const latest = notices[0];
  const dismissedId = useSyncExternalStore(
    subscribeDismissed,
    () => {
      try {
        return localStorage.getItem(STORAGE_KEY);
      } catch {
        return null;
      }
    },
    () => null,
  );

  if (!latest || dismissedNow || dismissedId === latest.id) return null;

  const dismiss = () => {
    try {
      localStorage.setItem(STORAGE_KEY, latest.id);
    } catch {
      /* ignore */
    }
    setDismissedNow(true);
  };

  const shown = expanded ? notices : [latest];

  return (
    <section aria-label="Site updates 网站更新通知" className="mb-4 rounded-2xl border border-[#d8cfb8] bg-[#fff8e6] px-4 py-3 text-[#22301f]">
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-sm font-bold">📣 Updates 更新通知</h2>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss notices 关闭通知"
          className="shrink-0 rounded-full border border-[#d8cfb8] bg-white/70 px-2 py-0.5 text-xs font-semibold text-[#5a6650]"
        >
          ✕
        </button>
      </div>
      <ul className="mt-2 space-y-2">
        {shown.map((n) => (
          <li key={n.id} className="text-sm leading-relaxed">
            <span className="font-semibold">{n.date}</span>
            <span className="font-semibold"> · {n.titleZh}</span>
            <span className="text-[#5a6650]"> / {n.titleEn}</span>
            <div className="text-[#5a6650]">{n.bodyZh}</div>
            <div className="text-xs text-[#8a7a52]">{n.bodyEn}</div>
          </li>
        ))}
      </ul>
      {notices.length > 1 && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="mt-2 text-xs font-semibold text-[#b5533c] underline"
        >
          {expanded ? "收起 Show less" : `查看全部 ${notices.length} 条 View all updates`}
        </button>
      )}
    </section>
  );
}
