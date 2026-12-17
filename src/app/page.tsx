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
      <section className="rounded-2xl bg-[#2e4228] px-5 py-8 text-[#f7f3ea] md:px-10 md:py-12">
        <h1 className="max-w-3xl text-3xl font-bold leading-tight md:text-5xl">{t.home.heroTitle[lang]}</h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed opacity-90 md:text-lg">{t.home.heroBody[lang]}</p>
        <Link href="/ask" className="mt-5 inline-flex min-h-11 items-center rounded-full bg-[#b5533c] px-6 text-base font-semibold">{t.home.heroCta[lang]}</Link>
      </section>
      <section className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((c) => (
          <Link key={c.slug} href={`/category/${c.slug}`} className="min-h-11 rounded-xl border border-[#d8cfb8] bg-white/70 p-5 shadow-sm transition hover:shadow">
            <h2 className="text-lg font-bold text-[#22301f]">
              {lang === "zh" ? c.nameZh : c.name}
              <span className="text-sm font-normal text-[#8a7a52]"> {lang === "zh" ? c.name : c.nameZh}</span>
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-[#5a6650]">{t.categoryIntro[c.slug]?.[lang] || c.intro}</p>
            <p className="mt-2 text-xs font-semibold text-[#b5533c]">{c.articles.length} {t.home.articles[lang]}</p>
          </Link>
        ))}
      </section>
    </div>
  );
}
