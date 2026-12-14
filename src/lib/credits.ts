// Credits skeleton for HerbMind paid mode. Payment is NOT connected yet:
// no checkout, no money is collected. Credits can only be granted today via
// one-time redemption codes issued by the admin (EXTRACT_SECRET) — the same
// ledger will be credited by the future payment webhook (e.g. Stripe).
//
// Accounts are anonymous browser ids (localStorage) for now; migrate the
// account_id to a real user id when login ships. Balances and every change
// are stored in Cloudflare D1 (credit_accounts / credit_ledger /
// redemption_codes). Redemption codes are stored only as SHA-256 hashes.

export const FREE_DAILY_QUESTIONS = 1; // 1 free preview answer per day; full answers unlock with credits
export const CREDIT_COST_STANDARD = 1; // 1 credit = 1 standard question
export const CREDIT_COST_DEEP_THINK = 3;

// Pay-per-use only: no monthly plan, no subscription, no auto-renewal.
// Free = 1 preview answer/day; each full answer is paid per use in credits.
export const PLANS = [
  { id: "free", priceUsd: 0, period: "forever", credits: 0, dailyFree: FREE_DAILY_QUESTIONS },
] as const;

// Single full answer, paid per use: $3.99 per answer (set by Jordan,
// 2026-12-14). 1 credit = 1 standard full answer, so credit packs are
// bulk-discounted from the $3.99 single price.
export const SINGLE_ANSWER = { credits: CREDIT_COST_STANDARD, priceUsd: 3.99 } as const;

export const CREDIT_PACKS = [
  { id: "mini", credits: 5, priceUsd: 16.99 },
  { id: "starter", credits: 10, priceUsd: 29.99 },
  { id: "value", credits: 30, priceUsd: 74.99 },
  { id: "large", credits: 100, priceUsd: 199.99 },
] as const;

type D1Result = { meta?: { changes?: number }; results?: Record<string, unknown>[] };
type D1Stmt = {
  bind: (...args: unknown[]) => { run: () => Promise<D1Result>; all: () => Promise<D1Result>; first: () => Promise<Record<string, unknown> | null> };
  run: () => Promise<D1Result>;
  all: () => Promise<D1Result>;
  first: () => Promise<Record<string, unknown> | null>;
};
type D1Like = { prepare: (sql: string) => D1Stmt };

export async function getDb(): Promise<D1Like | null> {
  try {
    const { getCloudflareContext } = await import("@opennextjs/cloudflare");
    const { env } = await getCloudflareContext({ async: true });
    return ((env as Record<string, unknown>).DB as D1Like) || null;
  } catch {
    return null;
  }
}

let schemaReady = false;
async function ensureSchema(db: D1Like): Promise<void> {
  if (schemaReady) return;
  await db.prepare(`CREATE TABLE IF NOT EXISTS credit_accounts (
    account_id TEXT PRIMARY KEY, balance INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`).run();
  await db.prepare(`CREATE TABLE IF NOT EXISTS credit_ledger (
    id INTEGER PRIMARY KEY AUTOINCREMENT, account_id TEXT NOT NULL,
    delta INTEGER NOT NULL, reason TEXT NOT NULL, ref TEXT,
    created_at TEXT NOT NULL)`).run();
  await db.prepare(`CREATE TABLE IF NOT EXISTS redemption_codes (
    code_hash TEXT PRIMARY KEY, credits INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'unused',
    created_at TEXT NOT NULL, redeemed_by TEXT, redeemed_at TEXT)`).run();
  schemaReady = true;
}

export function validAccountId(id: unknown): id is string {
  return typeof id === "string" && /^[a-zA-Z0-9-]{8,64}$/.test(id);
}

async function sha256Hex(text: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function getBalance(accountId: string): Promise<number | null> {
  const db = await getDb();
  if (!db) return null;
  try {
    await ensureSchema(db);
    const row = await db.prepare("SELECT balance FROM credit_accounts WHERE account_id = ?").bind(accountId).first();
    return row ? Number(row.balance || 0) : 0;
  } catch {
    return null;
  }
}

async function applyDelta(db: D1Like, accountId: string, delta: number, reason: string, ref?: string): Promise<number> {
  const now = new Date().toISOString();
  await db.prepare(
    "INSERT INTO credit_accounts (account_id, balance, created_at, updated_at) VALUES (?, 0, ?, ?) ON CONFLICT(account_id) DO NOTHING"
  ).bind(accountId, now, now).run();
  await db.prepare("UPDATE credit_accounts SET balance = balance + ?, updated_at = ? WHERE account_id = ?")
    .bind(delta, now, accountId).run();
  await db.prepare("INSERT INTO credit_ledger (account_id, delta, reason, ref, created_at) VALUES (?, ?, ?, ?, ?)")
    .bind(accountId, delta, reason, ref || null, now).run();
  const row = await db.prepare("SELECT balance FROM credit_accounts WHERE account_id = ?").bind(accountId).first();
  return Number(row?.balance || 0);
}

// Atomic spend: only deducts when balance covers the cost.
export async function spendCredits(accountId: string, cost: number, reason: string):
  Promise<{ ok: boolean; balance: number | null }> {
  const db = await getDb();
  if (!db) return { ok: false, balance: null };
  try {
    await ensureSchema(db);
    const now = new Date().toISOString();
    const res = await db.prepare(
      "UPDATE credit_accounts SET balance = balance - ?, updated_at = ? WHERE account_id = ? AND balance >= ?"
    ).bind(cost, now, accountId, cost).run();
    if (!res.meta?.changes) return { ok: false, balance: await getBalance(accountId) };
    await db.prepare("INSERT INTO credit_ledger (account_id, delta, reason, created_at) VALUES (?, ?, ?, ?)")
      .bind(accountId, -cost, reason, now).run();
    return { ok: true, balance: await getBalance(accountId) };
  } catch {
    return { ok: false, balance: null };
  }
}

export async function refundCredits(accountId: string, cost: number, reason: string): Promise<void> {
  const db = await getDb();
  if (!db) return;
  try {
    await ensureSchema(db);
    await applyDelta(db, accountId, cost, reason);
  } catch { /* best effort */ }
}

// Admin: issue a one-time redemption code. Plaintext returned once; only
// the SHA-256 hash is stored.
export async function createRedemptionCode(credits: number): Promise<string | null> {
  const db = await getDb();
  if (!db) return null;
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  const raw = [...bytes].map((b) => alphabet[b % alphabet.length]).join("");
  const code = `HM-${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8, 12)}-${raw.slice(12, 16)}`;
  try {
    await ensureSchema(db);
    await db.prepare("INSERT INTO redemption_codes (code_hash, credits, status, created_at) VALUES (?, ?, 'unused', ?)")
      .bind(await sha256Hex(code), credits, new Date().toISOString()).run();
    return code;
  } catch {
    return null;
  }
}

export async function redeemCode(accountId: string, code: string):
  Promise<{ ok: boolean; credits?: number; balance?: number | null; error?: string }> {
  const db = await getDb();
  if (!db) return { ok: false, error: "Credits backend unavailable." };
  const normalized = code.trim().toUpperCase();
  if (!/^HM(-[A-Z0-9]{4}){4}$/.test(normalized)) return { ok: false, error: "Invalid code format." };
  try {
    await ensureSchema(db);
    const hash = await sha256Hex(normalized);
    const row = await db.prepare("SELECT credits, status FROM redemption_codes WHERE code_hash = ?").bind(hash).first();
    if (!row) return { ok: false, error: "Code not found." };
    if (row.status !== "unused") return { ok: false, error: "Code already used." };
    const now = new Date().toISOString();
    const res = await db.prepare(
      "UPDATE redemption_codes SET status = 'redeemed', redeemed_by = ?, redeemed_at = ? WHERE code_hash = ? AND status = 'unused'"
    ).bind(accountId, now, hash).run();
    if (!res.meta?.changes) return { ok: false, error: "Code already used." };
    const credits = Number(row.credits || 0);
    const balance = await applyDelta(db, accountId, credits, "redeem_code");
    return { ok: true, credits, balance };
  } catch {
    return { ok: false, error: "Redemption failed. Please try again." };
  }
}
