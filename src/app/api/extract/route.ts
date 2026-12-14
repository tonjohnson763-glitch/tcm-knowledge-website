import { NextRequest, NextResponse } from "next/server";
import { extractToday, storeExtracted, cloudStats } from "@/lib/extract";

export const dynamic = "force-dynamic";

// Daily extraction endpoint, called by the GitHub Actions workflow.
// Protected by EXTRACT_SECRET header so the public cannot trigger writes.
// Extracted entries land in D1 as pending review; they are not cited in Q&A
// until a human approves and merges them.
export async function POST(req: NextRequest) {
  const secret = process.env.EXTRACT_SECRET;
  if (!secret) return NextResponse.json({ error: "EXTRACT_SECRET not configured." }, { status: 503 });
  if (req.headers.get("x-extract-secret") !== secret) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  const entries = await extractToday();
  const { stored, backend } = await storeExtracted(entries);
  const stats = await cloudStats();
  return NextResponse.json({ extracted: entries.length, stored, backend, topic: entries[0]?.topic || null, stats });
}

export async function GET() {
  const stats = await cloudStats();
  return NextResponse.json({ stats });
}
