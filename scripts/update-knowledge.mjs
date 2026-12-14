#!/usr/bin/env node
// Daily auto-learning check for the TCM herb skill.
//
// What it does:
// - Checks the license-verified upstream GitHub datasets and the
//   Wikisource classical-text pages for new
//   commits since the last recorded state (data/knowledge-state.json).
// - Writes a pending-review package: src/lib/pending-updates.json +
//   docs/pending-updates.md describing what changed upstream.
// What it NEVER does:
// - It never edits src/lib/knowledge.json. Medical content only goes live
//   after a human reviews the pending package and merges it manually.
//
// Run: node scripts/update-knowledge.mjs [--check]
// Exit code 0 always (report is in the output files); prints CHANGED=1/0
// for CI to decide whether to open a pull request.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SOURCES = [
  { repo: "ZhenruiWeng/tcm-herb-toxicity-dataset", license: "Apache-2.0" },
  { repo: "Elwyn921/Acu361", license: "CC-BY-SA-4.0" },
  { repo: "lm203688/tcm-mkg", license: "MIT" },
];
// Public-domain classical texts transcribed on Wikisource (CC BY-SA).
const WIKISOURCE_PAGES = ["黃帝內經", "難經", "食療本草", "傷寒論", "金匱要略", "針灸甲乙經", "本草綱目"];
// Domestic authoritative TCM reference sites: no free public API, content is
// never scraped/copied. Daily check only monitors homepage reachability.
const DOMESTIC_SITES = [
  { name: "国家中医药管理局", url: "https://www.natcm.gov.cn" },
  { name: "中国中医药网", url: "https://www.cntcm.com.cn" },
  { name: "国家药品监督管理局", url: "https://www.nmpa.gov.cn" },
  { name: "中药材天地网", url: "https://www.zyctd.com" },
];

const statePath = join(root, "data/knowledge-state.json");
const state = existsSync(statePath) ? JSON.parse(readFileSync(statePath, "utf8")) : {};
const headers = { Accept: "application/vnd.github+json", "User-Agent": "HerbMind-knowledge-updater" };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

async function latestCommit(repo) {
  const res = await fetch(`https://api.github.com/repos/${repo}/commits?per_page=1`, { headers });
  if (!res.ok) throw new Error(`${repo}: GitHub API ${res.status}`);
  const [commit] = await res.json();
  return {
    sha: commit.sha,
    date: commit.commit?.committer?.date || "",
    message: (commit.commit?.message || "").split("\n")[0].slice(0, 160),
    url: commit.html_url,
  };
}

const items = [];
const newState = { ...state };
for (const src of SOURCES) {
  try {
    const latest = await latestCommit(src.repo);
    const known = state[src.repo]?.sha;
    if (!known) {
      items.push({ repo: src.repo, license: src.license, type: "baseline", ...latest, note: "First check: baseline recorded, review before first merge." });
    } else if (known !== latest.sha) {
      items.push({ repo: src.repo, license: src.license, type: "upstream-change", previousSha: known, ...latest, note: "Upstream changed since last check. Review diff, re-extract entries, verify license unchanged, then merge manually." });
    }
    newState[src.repo] = { sha: latest.sha, date: latest.date };
  } catch (err) {
    items.push({ repo: src.repo, license: src.license, type: "check-failed", note: String(err.message || err) });
  }
}

try {
  const titles = encodeURIComponent(WIKISOURCE_PAGES.join("|"));
  const res = await fetch(`https://zh.wikisource.org/w/api.php?action=query&prop=revisions&rvprop=ids|timestamp&titles=${titles}&format=json&formatversion=2`,
    { headers: { "User-Agent": "HerbMind-knowledge-updater" } });
  if (!res.ok) throw new Error(`Wikisource API ${res.status}`);
  const data = await res.json();
  for (const page of data.query?.pages || []) {
    const rev = page.revisions?.[0];
    if (!rev) continue;
    const key = `wikisource:${page.title}`;
    const known = state[key]?.sha;
    const sha = String(rev.revid);
    if (!known) {
      items.push({ repo: key, license: "Public domain / CC BY-SA", type: "baseline", sha, date: rev.timestamp || "", note: "First check: baseline recorded, review before first merge." });
    } else if (known !== sha) {
      items.push({ repo: key, license: "Public domain / CC BY-SA", type: "upstream-change", previousSha: known, sha, date: rev.timestamp || "", url: `https://zh.wikisource.org/wiki/${encodeURIComponent(page.title)}`, note: "Wikisource transcription changed. Review diff, re-extract entries, strip dosages, then merge manually." });
    }
    newState[key] = { sha, date: rev.timestamp || "" };
  }
} catch (err) {
  items.push({ repo: "wikisource", license: "Public domain / CC BY-SA", type: "check-failed", note: String(err.message || err) });
}

const domesticStatus = [];
for (const site of DOMESTIC_SITES) {
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 10000);
    const res = await fetch(site.url, {
      method: "HEAD", redirect: "follow", signal: ctrl.signal,
      headers: { "User-Agent": "HerbMind-knowledge-updater (reachability check only)" },
    }).finally(() => clearTimeout(timer));
    domesticStatus.push({ ...site, reachable: res.status < 500, status: res.status });
  } catch (err) {
    domesticStatus.push({ ...site, reachable: false, status: 0, error: String(err.message || err).slice(0, 120) });
  }
}

const checkedAt = new Date().toISOString();
const pending = items.filter((i) => i.type === "upstream-change");
writeFileSync(join(root, "src/lib/pending-updates.json"), JSON.stringify({
  checkedAt,
  pendingCount: pending.length,
  domesticStatus,
  items,
  note: "Pending human review. Nothing here is live. Review docs/pending-updates.md, then merge approved entries into src/lib/knowledge.json manually.",
}, null, 2) + "\n");
writeFileSync(statePath, JSON.stringify(newState, null, 2) + "\n");

const md = [
  "# Pending knowledge updates (auto-generated, daily check)",
  "",
  `Checked: ${checkedAt}`,
  "",
  pending.length
    ? pending.map((i) => `- **${i.repo}** (${i.license}) — ${i.type}\n  - Latest: ${i.sha?.slice(0, 12) || "?"} ${i.date || ""} ${i.message || ""}\n  - ${i.url || ""}\n  - ${i.note}`).join("\n")
    : "No upstream changes since last check.",
  "",
  "## Domestic TCM reference sites (reachability only, content never copied)",
  ...domesticStatus.map((s) => `- ${s.name} ${s.url} — ${s.reachable ? `reachable (HTTP ${s.status})` : `unreachable${s.error ? `: ${s.error}` : ` (HTTP ${s.status})`}`}`),
  "",
  "## Review checklist (human)",
  "1. Open the upstream diff; confirm the license is unchanged.",
  "2. Re-extract entries; drop dosages, prescriptions and diagnosis content.",
  "3. Merge approved entries into `src/lib/knowledge.json`, bump skill version in `src/lib/skills.ts`.",
  "4. Clear this pending package (rerun the script after merging).",
  "",
].join("\n");
writeFileSync(join(root, "docs/pending-updates.md"), md);

console.log(`Checked ${SOURCES.length + WIKISOURCE_PAGES.length} sources + ${DOMESTIC_SITES.length} domestic reference sites (${domesticStatus.filter((s) => s.reachable).length} reachable) at ${checkedAt}; pending=${pending.length}`);
console.log(`CHANGED=${pending.length ? 1 : 0}`);
