"use client";

import { useState, useSyncExternalStore } from "react";
import noticesData from "@/lib/notices.json";
import { t, useLanguage } from "./language";

type Notice = {
  id: string;
  date: string;
  titleEn: string;
  titleZh: string;
  bodyEn: string;
  bodyZh: string;
  sourceUrl?: string;
  sourceEn?: string;
  sourceZh?: string;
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
  const { uiLang: lang } = useLanguage();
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
    <section aria-label={t.notice.heading[lang]} className="mb-4 rounded-2xl border border-[#d8cfb8] bg-[#FCFAF5] px-4 py-3.5 text-[#243823] md:px-[18px] md:py-4">
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-sm font-bold">{t.notice.heading[lang]}</h2>
        <button
          type="button"
          onClick={dismiss}
          aria-label={t.notice.dismiss[lang]}
          className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full border border-[#d8cfb8] bg-white/70 text-sm font-semibold text-[#6B705F]"
        >
          ✕
        </button>
      </div>
      <ul className="mt-1.5 space-y-2">
        {shown.map((n) => (
          <li key={n.id} className="text-sm leading-relaxed">
            <span className="font-semibold">{n.date}</span>
            <span className="font-semibold"> · {lang === "zh" ? n.titleZh : n.titleEn}</span>
            <div className={`mt-1.5 text-[#6B705F] ${expanded ? "" : "line-clamp-2 md:line-clamp-none"}`}>{lang === "zh" ? n.bodyZh : n.bodyEn}</div>
            {n.sourceUrl && (
              <a href={n.sourceUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-[#B75B45] underline">
                {lang === "zh" ? n.sourceZh ?? "查看来源" : n.sourceEn ?? "Source"}
              </a>
            )}
          </li>
        ))}
      </ul>
      <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="mt-1 inline-flex min-h-11 items-center text-sm font-semibold text-[#B75B45] underline"
        >
          {expanded ? t.notice.showLess[lang] : notices.length > 1 ? t.notice.viewAll[lang](notices.length) : lang === "zh" ? "展开" : "Show more"}
      </button>
    </section>
  );
}
