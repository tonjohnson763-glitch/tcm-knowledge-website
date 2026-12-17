import Link from "next/link";
import { notFound } from "next/navigation";
import { categories } from "@/lib/content";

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
    </div>
  );
}
