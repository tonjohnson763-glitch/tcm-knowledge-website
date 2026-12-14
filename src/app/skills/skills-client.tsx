"use client";

import { disclaimerEn, disclaimerZh } from "@/lib/content";
import { t, useLanguage } from "../language";

type Cloud = { total: number; pending: number; lastExtracted: string | null };
type Skill = {
  name: string; version: string; entries: number; generated: string;
  pendingCount: number; lastChecked: string | null;
  sources: { repo: string; url?: string; license: string; entries: number; what: string }[];
  webSources: { name: string; url: string; what: string }[];
  domesticSources: { name: string; url: string; what: string }[];
};

export default function SkillsClient({ cloud, skill: s }: { cloud: Cloud; skill: Skill }) {
  const { uiLang: lang } = useLanguage();
  const k = t.skills;
  const rows: [string, string][] = [
    [k.version[lang], s.version],
    [k.liveEntries[lang], String(s.entries)],
    [k.knowledgeBuilt[lang], s.generated],
    [k.pendingReview[lang], String(s.pendingCount)],
    [k.autoCheck[lang], k.daily[lang]],
    [k.lastChecked[lang], s.lastChecked || k.notYet[lang]],
    [k.cloudStored[lang], `${cloud.total} ${k.entriesUnit[lang]}`],
    [k.cloudPending[lang], String(cloud.pending)],
    [k.lastExtracted[lang], cloud.lastExtracted || k.notYet[lang]],
  ];
  return (
    <div>
      <h1 className="text-2xl font-bold">{k.title[lang]} <span className="text-base font-normal text-[#8a7a52]">{k.titleSub[lang]}</span></h1>
      <p className="mt-2 text-sm text-[#5a6650]">{k.intro[lang]}</p>

      <section className="mt-5 rounded-2xl border border-[#d8cfb8] bg-white/80 p-4">
        <h2 className="font-bold">{s.name}</h2>
        <dl className="mt-3 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
          {rows.map(([label, value]) => (
            <div key={label}><dt className="text-[#8a7a52]">{label}</dt><dd className="font-semibold">{value}</dd></div>
          ))}
        </dl>
      </section>

      <h2 className="mt-6 font-bold">{k.sourcesHeading[lang]}</h2>
      <ul className="mt-2 space-y-2 text-sm">
        {s.sources.map((src) => (
          <li key={src.repo} className="rounded-xl border border-[#d8cfb8] bg-white/70 px-3 py-2">
            <a className="font-semibold text-[#b5533c] underline" href={src.url || `https://github.com/${src.repo}`} target="_blank" rel="noreferrer">{src.repo}</a>
            <span className="text-[#5a6650]"> · {src.license} · {src.entries} {k.entriesUnit[lang]} — {src.what}</span>
          </li>
        ))}
      </ul>

      <h2 className="mt-6 font-bold">{k.webHeading[lang]}</h2>
      <ul className="mt-2 space-y-2 text-sm">
        {s.webSources.map((src) => (
          <li key={src.name} className="rounded-xl border border-[#d8cfb8] bg-white/70 px-3 py-2">
            <a className="font-semibold text-[#b5533c] underline" href={src.url} target="_blank" rel="noreferrer">{src.name}</a>
            <span className="text-[#5a6650]"> — {src.what}</span>
          </li>
        ))}
      </ul>

      <h2 className="mt-6 font-bold">{k.domesticHeading[lang]}</h2>
      <p className="mt-1 text-xs text-[#5a6650]">{k.domesticNote[lang]}</p>
      <ul className="mt-2 space-y-2 text-sm">
        {s.domesticSources.map((src) => (
          <li key={src.url} className="rounded-xl border border-[#d8cfb8] bg-white/70 px-3 py-2">
            <a className="font-semibold text-[#b5533c] underline" href={src.url} target="_blank" rel="noreferrer">{src.name}</a>
            <span className="text-[#5a6650]"> — {src.what}</span>
          </li>
        ))}
      </ul>

      <p className="mt-6 text-xs leading-relaxed text-[#5a6650]">{lang === "zh" ? disclaimerZh : disclaimerEn}</p>
    </div>
  );
}
