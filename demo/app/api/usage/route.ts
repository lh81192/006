import { NextResponse } from "next/server";
import { getSessionEmail } from "@/lib/session";
import { getState, recentLogs, usageSummary } from "@/lib/mock-db";

// 真实集成对应：new-api GET /api/log/self + /api/data/self
export async function GET() {
  const email = getSessionEmail();
  if (!email) return NextResponse.json({ error: "UNAUTH" }, { status: 401 });
  const _ = getState(email); // ensure init
  return NextResponse.json({
    summary: usageSummary(email),
    recent: recentLogs(email),
  });
}
