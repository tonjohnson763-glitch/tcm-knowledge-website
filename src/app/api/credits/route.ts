import { NextRequest, NextResponse } from "next/server";
import { createRedemptionCode, getBalance, redeemCode, validAccountId } from "@/lib/credits";

export const dynamic = "force-dynamic";

// GET /api/credits?account=<browser-account-id> -> { balance }
export async function GET(req: NextRequest) {
  const account = req.nextUrl.searchParams.get("account") || "";
  if (!validAccountId(account)) return NextResponse.json({ error: "Invalid account." }, { status: 400 });
  const balance = await getBalance(account);
  if (balance === null) return NextResponse.json({ error: "Credits backend unavailable." }, { status: 503 });
  return NextResponse.json({ balance, payment: "coming_soon" });
}

// POST /api/credits { action: "redeem", account, code }
// POST /api/credits { action: "create-code", credits } + x-extract-secret (admin only)
export async function POST(req: NextRequest) {
  let body: Record<string, unknown> = {};
  try { body = await req.json(); } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  if (body.action === "create-code") {
    const secret = process.env.EXTRACT_SECRET;
    if (!secret || req.headers.get("x-extract-secret") !== secret) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }
    const credits = Math.floor(Number(body.credits));
    if (!Number.isFinite(credits) || credits <= 0 || credits > 100000) {
      return NextResponse.json({ error: "Invalid credits amount." }, { status: 400 });
    }
    const code = await createRedemptionCode(credits);
    if (!code) return NextResponse.json({ error: "Could not create code." }, { status: 503 });
    return NextResponse.json({ code, credits });
  }

  if (body.action === "redeem") {
    if (!validAccountId(body.account)) return NextResponse.json({ error: "Invalid account." }, { status: 400 });
    const result = await redeemCode(body.account, String(body.code || ""));
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
    return NextResponse.json({ ok: true, credits: result.credits, balance: result.balance });
  }

  return NextResponse.json({ error: "Unknown action." }, { status: 400 });
}
