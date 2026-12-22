import type { Metadata, Viewport } from "next";
import "./globals.css";
import { LanguageProvider } from "./language";
import { SiteFooter, SiteHeader } from "./shell";
import { PageEffects } from "./effects";

export const metadata: Metadata = {
  metadataBase: new URL("https://tcm-knowledge-website.tonjohnson763.workers.dev"),
  title: { default: "HerbMind | Personal TCM AI Agent", template: "%s | HerbMind" },
  description: "HerbMind is a personal AI agent for Traditional Chinese Medicine: curated knowledge base, retrieval-augmented answers with sources, theory, herbs, formulas, acupoints and wellness in plain English.",
  keywords: ["Traditional Chinese Medicine", "TCM", "Chinese herbs", "acupuncture", "meridians", "ginseng", "astragalus", "yang sheng"],
  openGraph: { title: "HerbMind | Personal TCM AI Agent", description: "TCM theory, herbs, formulas, acupoints and wellness — educational content in plain English, with cited sources.", type: "website", locale: "en_US", siteName: "HerbMind" },
  twitter: { card: "summary", title: "HerbMind | Personal TCM AI Agent", description: "Educational TCM answers with cited sources. No diagnosis, no prescriptions." },
  robots: { index: true, follow: true },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#243823" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "WebApplication", name: "HerbMind", applicationCategory: "EducationalApplication", operatingSystem: "Web", description: "Personal AI agent for Traditional Chinese Medicine education, with cited sources. Not medical advice.", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } }) }} />
        <PageEffects />
        <LanguageProvider>
          <SiteHeader />
          <main className="mx-auto w-full max-w-[1100px] flex-1 px-4 py-4 sm:px-6 md:py-6 lg:px-8">{children}</main>
          <SiteFooter />
        </LanguageProvider>
      </body>
    </html>
  );
}
