import type { Metadata, Viewport } from "next";
import "./globals.css";
import { LanguageProvider } from "./language";
import { SiteFooter, SiteHeader } from "./shell";

export const metadata: Metadata = {
  title: "HerbMind | Personal TCM AI Agent",
  description: "HerbMind is a personal AI agent for Traditional Chinese Medicine: curated knowledge base, retrieval-augmented answers with sources, theory, herbs, formulas, acupoints and wellness in plain English.",
  keywords: ["Traditional Chinese Medicine", "TCM", "Chinese herbs", "acupuncture", "meridians", "ginseng", "astragalus", "yang sheng"],
  openGraph: { title: "HerbMind | Personal TCM AI Agent", description: "TCM theory, herbs, formulas, acupoints and wellness — educational content in plain English.", type: "website", locale: "en_US" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <LanguageProvider>
          <SiteHeader />
          <main className="mx-auto w-full max-w-[1100px] flex-1 px-4 py-4 sm:px-6 md:py-6 lg:px-8">{children}</main>
          <SiteFooter />
        </LanguageProvider>
      </body>
    </html>
  );
}
