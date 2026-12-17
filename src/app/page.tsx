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
      <section className="mx-auto max-w-[1036px] rounded-2xl bg-[#243823] p-5 text-[#F6F1E4] md:p-10">
        <h1 className="max-w-3xl text-[26px] font-bold leading-[1.25] md:text-[42px] md:leading-[1.2]">{t.home.heroTitle[lang]}</h1>
        <p className="mt-3 max-w-[680px] text-base leading-[1.6] opacity-90">{t.home.heroBody[lang]}</p>
        <Link href="/ask" className="mt-5 inline-flex h-11 items-center rounded-full bg-[#B75B45] px-6 text-base font-semibold">{t.home.heroCta[lang]}</Link>
      </section>
      <section className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((c) => (
          <Link key={c.slug} href={`/category/${c.slug}`} className="min-h-11 rounded-xl border border-[#d8cfb8] bg-[#FCFAF5] p-5 shadow-sm transition hover:shadow">
            <h2 className="text-xl font-bold text-[#243823]">
              {lang === "zh" ? c.nameZh : c.name}
              <span className="text-sm font-normal text-[#6B705F]"> {lang === "zh" ? c.name : c.nameZh}</span>
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-[#6B705F]">{t.categoryIntro[c.slug]?.[lang] || c.intro}</p>
            <p className="mt-2 text-sm font-semibold text-[#B75B45]">{c.articles.length} {t.home.articles[lang]}</p>
          </Link>
        ))}
      </section>
    </div>
  );
}
