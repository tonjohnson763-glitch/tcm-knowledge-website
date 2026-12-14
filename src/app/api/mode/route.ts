import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    mode: process.env.DEEPSEEK_API_KEY ? "live" : "demo",
    providers: { deepseek: Boolean(process.env.DEEPSEEK_API_KEY), webSearch: true },
    model: process.env.DEEPSEEK_MODEL || "deepseek-flash",
  });
}
