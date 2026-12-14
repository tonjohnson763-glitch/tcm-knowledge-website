import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { disclaimerEn, disclaimerZh } from "@/lib/content";

export const metadata: Metadata = {
  title: "HerbMind | Personal TCM AI Agent",
  description: "HerbMind is a personal AI agent for Traditional Chinese Medicine: curated knowledge base, retrieval-augmented answers with sources, theory, herbs, formulas, acupoints and wellness in plain English.",
  keywords: ["Traditional Chinese Medicine", "TCM", "Chinese herbs", "acupuncture", "meridians", "ginseng", "astragalus", "yang sheng"],
  openGraph: { title: "HerbMind | Personal TCM AI Agent", description: "TCM theory, herbs, formulas, acupoints and wellness — educational content in plain English.", type: "website", locale: "en_US" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <header className="bg-[#22301f] text-[#f7f3ea]">
          <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4">
            <Link href="/" className="text-lg font-bold tracking-wide">HerbMind <span className="text-sm font-normal opacity-80">中医药知识</span></Link>
            <nav className="flex gap-4 text-sm">
              <Link href="/" className="hover:underline">Home</Link>
              <Link href="/skills" className="hover:underline">Skills</Link>
              <Link href="/ask" className="rounded-full bg-[#b5533c] px-3 py-1 font-semibold hover:opacity-90">Chat</Link>
            </nav>
          </div>
        </header>
        <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6">{children}</main>
        <footer className="border-t border-[#d8cfb8] bg-[#efe8d8]">
          <div className="mx-auto max-w-3xl px-4 py-5 text-xs leading-relaxed text-[#5a6650]">
            <p>{disclaimerEn}</p>
            <p className="mt-2">{disclaimerZh}</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
