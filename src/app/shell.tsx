"use client";

import Link from "next/link";
import { disclaimerEn, disclaimerZh } from "@/lib/content";
import { LanguageToggle, t, useLanguage } from "./language";

export function SiteHeader() {
  const { uiLang: lang } = useLanguage();
  return (
    <header className="bg-[#22301f] text-[#f7f3ea]">
      <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4">
        <Link href="/" className="text-lg font-bold tracking-wide">HerbMind <span className="text-sm font-normal opacity-80">{t.nav.brandSub[lang]}</span></Link>
        <nav className="flex items-center gap-3 text-sm sm:gap-4">
          <Link href="/" className="hover:underline">{t.nav.home[lang]}</Link>
          <Link href="/skills" className="hover:underline">{t.nav.skills[lang]}</Link>
          <Link href="/pricing" className="hover:underline">{t.nav.pricing[lang]}</Link>
          <Link href="/ask" className="rounded-full bg-[#b5533c] px-3 py-1 font-semibold hover:opacity-90">{t.nav.chat[lang]}</Link>
          <LanguageToggle />
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  const { uiLang: lang } = useLanguage();
  return (
    <footer className="border-t border-[#d8cfb8] bg-[#efe8d8]">
      <div className="mx-auto max-w-3xl px-4 py-5 text-xs leading-relaxed text-[#5a6650]">
        <p>{lang === "zh" ? disclaimerZh : disclaimerEn}</p>
        <nav className="mt-3 flex flex-wrap gap-x-4 gap-y-1 font-semibold">
          <Link href="/privacy" className="hover:underline">{lang === "zh" ? "隐私政策" : "Privacy Policy"}</Link>
          <Link href="/terms" className="hover:underline">{lang === "zh" ? "服务条款" : "Terms of Service"}</Link>
          <Link href="/refund" className="hover:underline">{lang === "zh" ? "退款政策" : "Refund Policy"}</Link>
          <a href="mailto:tonjohnson763@gmail.com" className="hover:underline">{lang === "zh" ? "客服邮箱" : "Support"}: tonjohnson763@gmail.com</a>
        </nav>
      </div>
    </footer>
  );
}
