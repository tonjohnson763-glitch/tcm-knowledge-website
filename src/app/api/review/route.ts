import { NextRequest, NextResponse } from "next/server";
import { listExtracted, reviewExtracted } from "@/lib/extract";

export const dynamic = "force-dynamic";

// Admin-only review queue. Every request must carry the EXTRACT_SECRET in
// the x-extract-secret header; unauthenticated visitors get 401 and no data.
// Approving only flips review_status to 'approved' — entries are NOT merged
// into the live knowledge base automatically.
function authorized(req: NextRequest): boolean {
  const secret = process.env.EXTRACT_SECRET;
  if (!secret) return false;
  const given = req.headers.get("x-extract-secret") || "";
  if (given.length !== secret.length) return false;
  let diff = 0;
  for (let i = 0; i < secret.length; i++) diff |= given.charCodeAt(i) ^ secret.charCodeAt(i);
  return diff === 0;
}

export async function GET(req: NextRequest) {
  if (!process.env.EXTRACT_SECRET) return NextResponse.json({ error: "EXTRACT_SECRET not configured." }, { status: 503 });
  if (!authorized(req)) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const status = req.nextUrl.searchParams.get("status") || "pending";
  const entries = await listExtracted(status);
  return NextResponse.json({ entries });
}

export async function POST(req: NextRequest) {
  if (!process.env.EXTRACT_SECRET) return NextResponse.json({ error: "EXTRACT_SECRET not configured." }, { status: 503 });
  if (!authorized(req)) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  let body: { id?: unknown; action?: unknown };
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid JSON." }, { status: 400 }); }
  const id = Number(body.id);
  const action = String(body.action || "");
  if (!Number.isInteger(id) || id <= 0 || (action !== "approve" && action !== "reject")) {
    return NextResponse.json({ error: "Expected {id, action: 'approve'|'reject'}." }, { status: 400 });
  }
  const ok = await reviewExtracted(id, action === "approve" ? "approved" : "rejected");
  if (!ok) return NextResponse.json({ error: "Entry not found or already reviewed." }, { status: 404 });
  return NextResponse.json({ ok: true, id, status: action === "approve" ? "approved" : "rejected" });
}
