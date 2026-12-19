# HerbMind — Personal TCM AI Agent (name is provisional, rename freely)

A personal AI agent for Traditional Chinese Medicine, English-first for an international audience.
The agent has its own curated knowledge base (3,029 entries, see docs/knowledge-sources.md),
retrieval-augmented answers with cited sources, multi-turn conversation with browser-local history,
plus theory / herbs / formulas / acupoints / wellness articles. DeepSeek is only the underlying
language-model engine, connected server-side via DEEPSEEK_API_KEY.

**Compliance:** educational content only. No diagnosis, no prescriptions, no dosage recommendations.
Emergency symptoms are directed to emergency care. Every page carries a disclaimer.

## Stack
Next.js 16 + TypeScript + Tailwind CSS 4, deployed on Cloudflare Workers via OpenNext.

## Local development
```bash
npm install
cp .env.example .env.local   # fill DEEPSEEK_API_KEY for live Q&A (optional)
npm run dev                  # http://localhost:3000
npm run lint && npm run build
```
Without `DEEPSEEK_API_KEY`, the Q&A runs in clearly-labelled demo mode.

## Environment variables
- `DEEPSEEK_API_KEY` — DeepSeek API key (server-side only, never commit).
- `DEEPSEEK_MODEL` — optional, defaults to `deepseek-flash`.

## Deploy (Cloudflare Workers)
1. Push this repo to GitHub.
2. Cloudflare dashboard → Workers & Pages → Create → Import a repository → select this repo.
   Build command: `npx opennextjs-cloudflare build` · Deploy command: `npx wrangler deploy`
3. After first deploy, add the secret: Worker → Settings → Variables and Secrets →
   Add → type **Secret**, name `DEEPSEEK_API_KEY`, value = your DeepSeek key. Redeploy/restart applies it.
4. Verify `https://<worker>.workers.dev/api/mode` returns `providers.deepseek: true`.

## Custom domain (later)
Buy a domain, add it as a Cloudflare zone, then Worker → Settings → Domains & Routes →
Add custom domain. Point the registrar nameservers to Cloudflare if the domain is bought elsewhere.

## Rate limiting
Guests: 5 AI questions per IP per day, counted in Worker isolate memory (soft limit —
resets on isolate recycle, not shared across regions). Move counters to D1/KV for strict
enforcement before charging users.

## Smart search & daily herb-skill updates
- Chat smart-search toggle queries Europe PMC / PubMed live (fixed hosts, cited as [W1]...)
  and adds external reference links to 百度百科 and domestic authoritative TCM sites
  （国家中医药管理局 natcm.gov.cn / 中国中医药网 cntcm.com.cn / 国家药监局 nmpa.gov.cn /
  中药材天地网 zyctd.com). None has a free public API and their content is copyrighted:
  never scraped or bulk-copied, anti-bot measures never bypassed. A real Baidu
  千帆/文心 search integration needs `BAIDU_SEARCH_API_KEY` (optional, not yet provided).
  The daily check only monitors those homepages' reachability.
- Homepage update notices live in `src/lib/notices.json` (prepend new bilingual items);
  visitors can dismiss them (remembered per latest notice id).
- `scripts/update-knowledge.mjs` checks the license-verified upstream datasets and Wikisource classical texts;
  `.github/workflows/update-knowledge.yml` runs it **daily** and opens a pending-review PR
  when upstream changes. Live knowledge never updates without human review/merge.
- Skill status page: `/skills` (version, entries, pending-review count, sources).
