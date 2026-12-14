import { herbSkill } from "@/lib/skills";
import { cloudStats } from "@/lib/extract";

export const dynamic = "force-dynamic";
import { disclaimerEn } from "@/lib/content";

export const metadata = { title: "Herb Skill | HerbMind" };

export default async function SkillsPage() {
  const s = herbSkill;
  const cloud = await cloudStats();
  return (
    <div>
      <h1 className="text-2xl font-bold">Agent Skills <span className="text-base font-normal text-[#8a7a52]">中药技能</span></h1>
      <p className="mt-2 text-sm text-[#5a6650]">
        HerbMind learns from licensed public sources. An automated check runs <strong>daily</strong> and stages
        any new or changed entries in a pending-review queue (Cloudflare D1) — nothing goes live without human approval. Each day the Agent also extracts structured entries on a rotating herb topic from Europe PMC / PubMed into the same pending queue.
        The chat can also search live biomedical literature (Europe PMC / PubMed) with sources cited, and
        surfaces domestic authoritative TCM reference sites （国家中医药管理局 / 中国中医药网 / 国家药监局 / 中药材天地网）
        as external links for live updates — those sites have no free public API, so their content is never
        scraped or copied; the daily check only monitors homepage reachability.
      </p>

      <section className="mt-5 rounded-2xl border border-[#d8cfb8] bg-white/80 p-4">
        <h2 className="font-bold">{s.name}</h2>
        <dl className="mt-3 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
          <div><dt className="text-[#8a7a52]">Version</dt><dd className="font-semibold">{s.version}</dd></div>
          <div><dt className="text-[#8a7a52]">Live entries</dt><dd className="font-semibold">{s.entries}</dd></div>
          <div><dt className="text-[#8a7a52]">Knowledge built</dt><dd className="font-semibold">{s.generated}</dd></div>
          <div><dt className="text-[#8a7a52]">Pending review</dt><dd className="font-semibold">{s.pendingCount}</dd></div>
          <div><dt className="text-[#8a7a52]">Auto-check</dt><dd className="font-semibold">Daily</dd></div>
          <div><dt className="text-[#8a7a52]">Last checked</dt><dd className="font-semibold">{s.lastChecked || "not yet"}</dd></div>
          <div><dt className="text-[#8a7a52]">Cloud-stored (D1)</dt><dd className="font-semibold">{cloud.total} entries</dd></div>
          <div><dt className="text-[#8a7a52]">Cloud pending</dt><dd className="font-semibold">{cloud.pending}</dd></div>
          <div><dt className="text-[#8a7a52]">Last extracted</dt><dd className="font-semibold">{cloud.lastExtracted || "not yet"}</dd></div>
        </dl>
      </section>

      <h2 className="mt-6 font-bold">Knowledge sources (license-verified)</h2>
      <ul className="mt-2 space-y-2 text-sm">
        {s.sources.map((src) => (
          <li key={src.repo} className="rounded-xl border border-[#d8cfb8] bg-white/70 px-3 py-2">
            <a className="font-semibold text-[#b5533c] underline" href={src.url || `https://github.com/${src.repo}`} target="_blank" rel="noreferrer">{src.repo}</a>
            <span className="text-[#5a6650]"> · {src.license} · {src.entries} entries — {src.what}</span>
          </li>
        ))}
      </ul>

      <h2 className="mt-6 font-bold">Live web sources (smart search)</h2>
      <ul className="mt-2 space-y-2 text-sm">
        {s.webSources.map((src) => (
          <li key={src.name} className="rounded-xl border border-[#d8cfb8] bg-white/70 px-3 py-2">
            <a className="font-semibold text-[#b5533c] underline" href={src.url} target="_blank" rel="noreferrer">{src.name}</a>
            <span className="text-[#5a6650]"> — {src.what}</span>
          </li>
        ))}
      </ul>

      <h2 className="mt-6 font-bold">Domestic TCM reference sources 国内中药参考来源</h2>
      <p className="mt-1 text-xs text-[#5a6650]">External reference links only — no free public API, content not fetched or copied. Homepage reachability is monitored by the daily check.</p>
      <ul className="mt-2 space-y-2 text-sm">
        {s.domesticSources.map((src) => (
          <li key={src.url} className="rounded-xl border border-[#d8cfb8] bg-white/70 px-3 py-2">
            <a className="font-semibold text-[#b5533c] underline" href={src.url} target="_blank" rel="noreferrer">{src.name}</a>
            <span className="text-[#5a6650]"> — {src.what}</span>
          </li>
        ))}
      </ul>

      <p className="mt-6 text-xs leading-relaxed text-[#5a6650]">{disclaimerEn}</p>
    </div>
  );
}
