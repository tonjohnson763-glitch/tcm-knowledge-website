# Pending knowledge updates (auto-generated, daily check)

Checked: 2026-12-22T03:05:06.204Z

- **Elwyn921/Acu361** (CC-BY-SA-4.0) — upstream-change
  - Latest: 2fe3e3ecfbd2 2026-12-22T00:36:55Z Website: page titles, descriptions and preview picture for search results
  - https://github.com/Elwyn921/Acu361/commit/2fe3e3ecfbd23f7f5b2bb5544105c09e8c0e56a3
  - Upstream changed since last check. Review diff, re-extract entries, verify license unchanged, then merge manually.
- **wikisource:本草綱目** (Public domain / CC BY-SA) — upstream-change
  - Latest: 14228080 2026-12-19T19:06:38Z 
  - https://zh.wikisource.org/wiki/%E6%9C%AC%E8%8D%89%E7%B6%B1%E7%9B%AE
  - Wikisource transcription changed. Review diff, re-extract entries, strip dosages, then merge manually.

## Domestic TCM reference sites (reachability only, content never copied)
- 国家中医药管理局 https://www.natcm.gov.cn — unreachable: fetch failed
- 中国中医药网 https://www.cntcm.com.cn — reachable (HTTP 200)
- 国家药品监督管理局 https://www.nmpa.gov.cn — reachable (HTTP 412)
- 中药材天地网 https://www.zyctd.com — unreachable: fetch failed

## Review checklist (human)
1. Open the upstream diff; confirm the license is unchanged.
2. Re-extract entries; drop dosages, prescriptions and diagnosis content.
3. Merge approved entries into `src/lib/knowledge.json`, bump skill version in `src/lib/skills.ts`.
4. Clear this pending package (rerun the script after merging).
