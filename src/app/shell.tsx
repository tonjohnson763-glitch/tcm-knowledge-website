"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { disclaimerEn, disclaimerZh } from "@/lib/content";
import { LanguageToggle, t, useLanguage } from "./language";

export function SiteHeader() {
  const { uiLang: lang } = useLanguage();
  const pathname = usePathname();
  const active = (href: string) => pathname === href || (href !== "/" && pathname.startsWith(href + "/"));
  const navCls = (href: string) => `inline-flex h-10 items-center px-3 hover:underline sm:h-11 ${active(href) ? "nav-active" : ""}`;
  return (
    <header className="bg-[#243823] text-[#F6F1E4]">
      <div className="mx-auto flex max-w-[1100px] flex-wrap items-center justify-between gap-x-3 gap-y-0 px-4 py-0 sm:h-[60px] sm:flex-nowrap sm:px-6 lg:px-8">
        <Link href="/" className="flex h-10 items-center text-[18px] font-bold tracking-wide sm:h-11">HerbMind <span className="ml-2 hidden text-sm font-normal opacity-80 sm:inline">{t.nav.brandSub[lang]}</span></Link>
        <nav className="order-3 flex h-10 w-full items-center justify-between gap-1 text-sm sm:order-2 sm:ml-auto sm:h-11 sm:w-auto sm:justify-normal sm:gap-2">
          <Link href="/" aria-current={active("/") ? "page" : undefined} className={navCls("/")}>{t.nav.home[lang]}</Link>
          <Link href="/skills" aria-current={active("/skills") ? "page" : undefined} className={navCls("/skills")}>{t.nav.skills[lang]}</Link>
          <Link href="/pricing" aria-current={active("/pricing") ? "page" : undefined} className={navCls("/pricing")}>{t.nav.pricing[lang]}</Link>
          <Link href="/ask" aria-current={active("/ask") ? "page" : undefined} className={`relative inline-flex h-10 items-center rounded-full bg-[#B75B45] px-4 font-semibold hover:opacity-90 sm:h-11 ${active("/ask") ? "ring-2 ring-[#F6F1E4] ring-offset-2 ring-offset-[#243823]" : ""}`}>{t.nav.chat[lang]}</Link>
        </nav>
        <div className="order-2 ml-auto flex h-10 items-center sm:order-3 sm:ml-2 sm:h-11"><LanguageToggle /></div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  const { uiLang: lang } = useLanguage();
  const pathname = usePathname();
  const footCls = (href: string) => `inline-flex min-h-11 items-center px-2 hover:underline ${pathname === href ? "font-bold text-[#B75B45] underline underline-offset-4" : ""}`;
  return (
    <footer className="border-t border-[#d8cfb8] bg-[#efe8d8]">
      <div className="mx-auto max-w-[1100px] px-4 py-5 text-sm leading-relaxed text-[#6B705F] sm:px-6 lg:px-8">
        <p>{lang === "zh" ? disclaimerZh : disclaimerEn}</p>
        <nav className="mt-2 flex flex-wrap gap-x-2 gap-y-1 font-semibold">
          <Link href="/privacy" aria-current={pathname === "/privacy" ? "page" : undefined} className={footCls("/privacy")}>{lang === "zh" ? "隐私政策" : "Privacy Policy"}</Link>
          <Link href="/terms" aria-current={pathname === "/terms" ? "page" : undefined} className={footCls("/terms")}>{lang === "zh" ? "服务条款" : "Terms of Service"}</Link>
          <Link href="/refund" aria-current={pathname === "/refund" ? "page" : undefined} className={footCls("/refund")}>{lang === "zh" ? "退款政策" : "Refund Policy"}</Link>
          <a href="mailto:tonjohnson763@gmail.com" className="inline-flex min-h-11 items-center px-2 hover:underline">{lang === "zh" ? "客服邮箱" : "Support"}: tonjohnson763@gmail.com</a>
        </nav>
      </div>
    </footer>
  );
}
