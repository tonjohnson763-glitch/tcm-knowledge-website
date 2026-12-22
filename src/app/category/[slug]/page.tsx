import Link from "next/link";
import { notFound } from "next/navigation";
import { categories } from "@/lib/content";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = categories.find((c) => c.slug === slug);
  if (!category) return {};
  return { title: category.name, description: category.intro, alternates: { canonical: `/category/${category.slug}` } };
}

export function generateStaticParams() {
  return categories.map((c) => ({ slug: c.slug }));
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = categories.find((c) => c.slug === slug);
  if (!category) notFound();
  return (
    <div>
      <Link href="/" className="inline-flex min-h-11 items-center text-sm font-semibold text-[#b5533c]">← All categories</Link>
      <h1 className="mt-2 text-2xl font-bold md:text-4xl">{category.name} <span className="text-base font-normal text-[#8a7a52]">{category.nameZh}</span></h1>
      <p className="mt-2 max-w-3xl text-base leading-relaxed text-[#5a6650]">{category.intro}</p>
      <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
        {category.articles.map((a) => (
          <article key={a.title} className="rounded-xl border border-[#d8cfb8] bg-white/70 p-5 shadow-sm">
            <h2 className="text-lg font-bold">{a.title}</h2>
            <p className="mt-1 text-sm italic text-[#8a7a52]">{a.summary}</p>
            {a.body.map((p, i) => (<p key={i} className="mt-2 text-base leading-[1.7]">{p}</p>))}
            {a.source && <p className="mt-2 text-xs text-[#5a6650]">Source note: {a.source}</p>}
          </article>
        ))}
      </div>
      <nav className="mt-8 flex flex-wrap gap-2" aria-label="All categories">
        {categories.filter((c) => c.slug !== category.slug).map((c) => (
          <Link key={c.slug} href={`/category/${c.slug}`} className="inline-flex min-h-11 items-center rounded-full border border-[#d8cfb8] bg-[#FCFAF5] px-4 text-sm font-semibold text-[#243823] hover:shadow">{c.name} {c.nameZh}</Link>
        ))}
        <Link href="/ask" className="inline-flex min-h-11 items-center rounded-full bg-[#B75B45] px-4 text-sm font-semibold text-white">Ask HerbMind →</Link>
      </nav>
      <p className="mt-4 text-xs leading-relaxed text-[#5a6650]">Educational only — no diagnosis, treatment, prescriptions or dosages. Sources are noted where available; traditional claims are labelled as traditional framing, not proven efficacy.</p>
    </div>
  );
}
