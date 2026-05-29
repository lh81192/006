import { NextResponse } from "next/server";
import { getSessionEmail } from "@/lib/session";
import { invoiceHistory, getState, usageSummary } from "@/lib/mock-db";

// 真实集成对应：聚合 Stripe invoices + new-api usage
export async function GET() {
  const email = getSessionEmail();
  if (!email) return NextResponse.json({ error: "UNAUTH" }, { status: 401 });
  return NextResponse.json({
    invoices: invoiceHistory(email),
    plan: getState(email).user.plan,
    usage: usageSummary(email),
  });
}
