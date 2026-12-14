import Link from "next/link";
import { categories } from "@/lib/content";
import NoticeBar from "./notice-bar";

export default function Home() {
  return (
    <div>
      <NoticeBar />
      <section className="rounded-2xl bg-[#2e4228] px-5 py-8 text-[#f7f3ea]">
        <h1 className="text-3xl font-bold leading-tight">Meet HerbMind — a Personal AI Agent for Traditional Chinese Medicine</h1>
        <p className="mt-3 text-sm leading-relaxed opacity-90">
          HerbMind is a personal AI agent with its own curated TCM knowledge base (3,010 entries from
          licensed open datasets and classical texts), retrieval-augmented answers with cited sources,
          and conversation memory. The underlying language model is just the engine — the knowledge
          and the agent experience are the product. Educational only: no diagnosis, no prescriptions.
        </p>
        <Link href="/ask" className="mt-5 inline-block rounded-full bg-[#b5533c] px-5 py-2 text-sm font-semibold">Chat with HerbMind</Link>
      </section>
      <section className="mt-6 grid gap-3 sm:grid-cols-2">
        {categories.map((c) => (
          <Link key={c.slug} href={`/category/${c.slug}`} className="rounded-xl border border-[#d8cfb8] bg-white/70 p-4 shadow-sm transition hover:shadow">
            <h2 className="text-lg font-bold text-[#22301f]">{c.name} <span className="text-sm font-normal text-[#8a7a52]">{c.nameZh}</span></h2>
            <p className="mt-1 text-sm text-[#5a6650]">{c.intro}</p>
            <p className="mt-2 text-xs font-semibold text-[#b5533c]">{c.articles.length} articles →</p>
          </Link>
        ))}
      </section>
    </div>
  );
}
