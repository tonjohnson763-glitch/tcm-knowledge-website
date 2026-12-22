"use client";

import Link from "next/link";
import { KB_ENTRIES_LABEL, categories, disclaimerEn, disclaimerZh } from "@/lib/content";
import NoticeBar from "./notice-bar";
import { t, useLanguage } from "./language";

export default function Home() {
  const { uiLang: lang } = useLanguage();
  const zh = lang === "zh";
  const trust = zh
    ? [`${KB_ENTRIES_LABEL} 条精选知识库`, "回答附来源引用", "每天 1 次免费预览", "仅供教育科普"]
    : [`${KB_ENTRIES_LABEL} curated entries`, "Answers with cited sources", "1 free preview a day", "Educational only"];
  const steps = zh
    ? [
        ["1 · 提问", "用中文或英文问中药、方剂、穴位或养生问题。"],
        ["2 · 看来源", "预览先给要点与框架，来源一并展示，可自行核对。安全提示永远免费。"],
        ["3 · 按需解锁", "需要详细科普时按次付费，无月卡、无自动续费。演示模式不扣费。"],
      ]
    : [
        ["1 · Ask", "Ask about herbs, formulas, acupoints or wellness — in English or Chinese."],
        ["2 · Check sources", "The free preview gives key points and an outline, with sources shown. Safety guidance is always free."],
        ["3 · Unlock if needed", "Pay per full answer only when you want the detail. No monthly plan, no auto-renewal. Demo mode charges nothing."],
      ];
  return (
    <div>
      <NoticeBar />
      <section className="mx-auto max-w-[1036px] rounded-2xl bg-[#243823] p-5 text-[#F6F1E4] md:p-10">
        <p className="text-sm font-semibold uppercase tracking-wide opacity-80">{zh ? "中医药个人 AI Agent" : "Personal TCM AI Agent"}</p>
        <h1 className="mt-2 max-w-3xl text-[26px] font-bold leading-[1.25] md:text-[42px] md:leading-[1.2]">{t.home.heroTitle[lang]}</h1>
        <p className="mt-3 max-w-[680px] text-base leading-[1.6] opacity-90">{t.home.heroBody[lang](KB_ENTRIES_LABEL)}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/ask" className="inline-flex min-h-11 items-center rounded-full bg-[#B75B45] px-6 text-base font-semibold">{t.home.heroCta[lang]}</Link>
          <Link href="/pricing" className="inline-flex min-h-11 items-center rounded-full border border-[#F6F1E4]/50 px-6 text-base font-semibold hover:bg-white/10">{zh ? "查看定价" : "See pricing"}</Link>
        </div>
        <ul className="mt-6 grid grid-cols-2 gap-2 text-sm lg:grid-cols-4" aria-label={zh ? "信任要点" : "Trust points"}>
          {trust.map((item) => (<li key={item} className="rounded-xl bg-white/10 px-3 py-2.5 font-semibold">{item}</li>))}
        </ul>
      </section>
      <section className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3" aria-label={zh ? "使用方式" : "How it works"}>
        {steps.map(([title, body]) => (
          <div key={title} className="rounded-xl border border-[#d8cfb8] bg-[#FCFAF5] p-5 shadow-sm">
            <h2 className="text-base font-bold text-[#243823]">{title}</h2>
            <p className="mt-1 text-sm leading-relaxed text-[#6B705F]">{body}</p>
          </div>
        ))}
      </section>
      <h2 className="mt-8 text-xl font-bold text-[#243823]">{zh ? "浏览知识分类" : "Browse the knowledge base"}</h2>
      <section className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((c) => (
          <Link key={c.slug} href={`/category/${c.slug}`} className="min-h-11 rounded-xl border border-[#d8cfb8] bg-[#FCFAF5] p-5 shadow-sm transition hover:shadow">
            <h3 className="text-xl font-bold text-[#243823]">{zh ? c.nameZh : c.name}<span className="text-sm font-normal text-[#6B705F]"> {zh ? c.name : c.nameZh}</span></h3>
            <p className="mt-1 text-sm leading-relaxed text-[#6B705F]">{t.categoryIntro[c.slug]?.[lang] || c.intro}</p>
            <p className="mt-2 text-sm font-semibold text-[#B75B45]">{c.articles.length} {t.home.articles[lang]}</p>
          </Link>
        ))}
      </section>
      <p className="mt-6 rounded-xl border border-[#d8cfb8] bg-[#efe8d8] p-4 text-sm leading-relaxed text-[#6B705F]">{zh ? disclaimerZh : disclaimerEn}</p>
    </div>
  );
}
