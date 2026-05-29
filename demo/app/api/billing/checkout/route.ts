import { NextResponse } from "next/server";
import { getSessionEmail } from "@/lib/session";
import { setPlan } from "@/lib/mock-db";
import { PLANS, type PlanKey } from "@/lib/models";

// 真实集成对应：stripe.checkout.sessions.create -> redirect to Stripe -> webhook 回填配额
export async function POST(req: Request) {
  const form = await req.formData();
  const plan = (form.get("plan") as PlanKey) || "growth";
  const interval = (form.get("interval") as string) || "month";

  const email = getSessionEmail();
  // 未登录 → 引导到 signup，登录后再下单（real Clerk 流程亦如此）
  if (!email) {
    const url = new URL("/signup", req.url);
    url.searchParams.set("next", `/api/billing/checkout?plan=${plan}&interval=${interval}`);
    return NextResponse.redirect(url, { status: 303 });
  }

  if (plan === "enterprise") {
    return NextResponse.redirect(new URL("/solutions?topic=enterprise", req.url), { status: 303 });
  }
  if (plan === "business") {
    return NextResponse.redirect(new URL("/solutions?topic=business", req.url), { status: 303 });
  }

  const p = PLANS[plan];
  setPlan(email, plan, p.tokenAllowanceM);

  const successUrl = new URL("/dashboard", req.url);
  successUrl.searchParams.set("checkout", "success");
  successUrl.searchParams.set("plan", plan);
  successUrl.searchParams.set("interval", interval);
  return NextResponse.redirect(successUrl, { status: 303 });
}
