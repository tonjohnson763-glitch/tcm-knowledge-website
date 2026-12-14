"use client";

import Link from "next/link";
import { categories } from "@/lib/content";
import NoticeBar from "./notice-bar";
import { t, useLanguage } from "./language";

export default function Home() {
  const { uiLang: lang } = useLanguage();
  return (
    <div>
      <NoticeBar />
      <section className="rounded-2xl bg-[#2e4228] px-5 py-8 text-[#f7f3ea]">
        <h1 className="text-3xl font-bold leading-tight">{t.home.heroTitle[lang]}</h1>
        <p className="mt-3 text-sm leading-relaxed opacity-90">{t.home.heroBody[lang]}</p>
        <Link href="/ask" className="mt-5 inline-block rounded-full bg-[#b5533c] px-5 py-2 text-sm font-semibold">{t.home.heroCta[lang]}</Link>
      </section>
      <section className="mt-6 grid gap-3 sm:grid-cols-2">
        {categories.map((c) => (
          <Link key={c.slug} href={`/category/${c.slug}`} className="rounded-xl border border-[#d8cfb8] bg-white/70 p-4 shadow-sm transition hover:shadow">
            <h2 className="text-lg font-bold text-[#22301f]">
              {lang === "zh" ? c.nameZh : c.name}
              <span className="text-sm font-normal text-[#8a7a52]"> {lang === "zh" ? c.name : c.nameZh}</span>
            </h2>
            <p className="mt-1 text-sm text-[#5a6650]">{t.categoryIntro[c.slug]?.[lang] || c.intro}</p>
            <p className="mt-2 text-xs font-semibold text-[#b5533c]">{c.articles.length} {t.home.articles[lang]}</p>
          </Link>
        ))}
      </section>
    </div>
  );
}
