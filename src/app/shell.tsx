"use client";

import Link from "next/link";
import { disclaimerEn, disclaimerZh } from "@/lib/content";
import { LanguageToggle, t, useLanguage } from "./language";

export function SiteHeader() {
  const { uiLang: lang } = useLanguage();
  return (
    <header className="bg-[#22301f] text-[#f7f3ea]">
      <div className="mx-auto flex max-w-[1100px] flex-wrap items-center justify-between gap-x-3 gap-y-1 px-4 py-2 sm:px-6 lg:px-8">
        <Link href="/" className="flex min-h-11 items-center text-lg font-bold tracking-wide">HerbMind <span className="ml-2 hidden text-sm font-normal opacity-80 sm:inline">{t.nav.brandSub[lang]}</span></Link>
        <nav className="order-3 flex w-full items-center justify-between gap-1 text-sm sm:order-2 sm:ml-auto sm:w-auto sm:justify-normal sm:gap-2">
          <Link href="/" className="inline-flex min-h-11 items-center px-2 hover:underline">{t.nav.home[lang]}</Link>
          <Link href="/skills" className="inline-flex min-h-11 items-center px-2 hover:underline">{t.nav.skills[lang]}</Link>
          <Link href="/pricing" className="inline-flex min-h-11 items-center px-2 hover:underline">{t.nav.pricing[lang]}</Link>
          <Link href="/ask" className="inline-flex min-h-11 items-center rounded-full bg-[#b5533c] px-4 font-semibold hover:opacity-90">{t.nav.chat[lang]}</Link>
        </nav>
        <div className="order-2 ml-auto sm:order-3 sm:ml-2"><LanguageToggle /></div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  const { uiLang: lang } = useLanguage();
  return (
    <footer className="border-t border-[#d8cfb8] bg-[#efe8d8]">
      <div className="mx-auto max-w-[1100px] px-4 py-5 text-[13px] leading-relaxed text-[#5a6650] sm:px-6 lg:px-8">
        <p>{lang === "zh" ? disclaimerZh : disclaimerEn}</p>
        <nav className="mt-2 flex flex-wrap gap-x-2 gap-y-1 font-semibold">
          <Link href="/privacy" className="inline-flex min-h-11 items-center px-2 hover:underline">{lang === "zh" ? "隐私政策" : "Privacy Policy"}</Link>
          <Link href="/terms" className="inline-flex min-h-11 items-center px-2 hover:underline">{lang === "zh" ? "服务条款" : "Terms of Service"}</Link>
          <Link href="/refund" className="inline-flex min-h-11 items-center px-2 hover:underline">{lang === "zh" ? "退款政策" : "Refund Policy"}</Link>
          <a href="mailto:tonjohnson763@gmail.com" className="inline-flex min-h-11 items-center px-2 hover:underline">{lang === "zh" ? "客服邮箱" : "Support"}: tonjohnson763@gmail.com</a>
        </nav>
      </div>
    </footer>
  );
}
