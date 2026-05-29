import { NextResponse } from "next/server";
import { getSessionEmail } from "@/lib/session";
import { getState, usageSummary } from "@/lib/mock-db";
import { PLANS } from "@/lib/models";

// 真实集成对应：new-api GET /api/user/self + BFF subscriptions 表
export async function GET() {
  const email = getSessionEmail();
  if (!email) return NextResponse.json({ error: "UNAUTH" }, { status: 401 });
  const s = getState(email);
  const u = usageSummary(email);
  const plan = PLANS[s.user.plan];
  return NextResponse.json({
    user: { email: s.user.email, name: s.user.name },
    plan: { key: plan.key, monthlyPriceGBP: plan.monthlyPriceGBP, maxKeys: plan.maxKeys },
    usage: u,
  });
}
