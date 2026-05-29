import { NextResponse } from "next/server";
import { getSessionEmail } from "@/lib/session";
import { createKey, getState, listKeys } from "@/lib/mock-db";
import { PLANS } from "@/lib/models";

// 真实集成对应：new-api GET /api/token/ + POST /api/token/
export async function GET() {
  const email = getSessionEmail();
  if (!email) return NextResponse.json({ error: "UNAUTH" }, { status: 401 });
  return NextResponse.json({ keys: listKeys(email) });
}

export async function POST(req: Request) {
  const email = getSessionEmail();
  if (!email) return NextResponse.json({ error: "UNAUTH" }, { status: 401 });
  const body = (await req.json().catch(() => ({}))) as { name?: string };
  const s = getState(email);
  const plan = PLANS[s.user.plan];
  try {
    const key = createKey(email, body.name, plan.maxKeys);
    return NextResponse.json({ key }, { status: 201 });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "ERR";
    if (msg === "PLAN_LIMIT") {
      return NextResponse.json(
        { error: "PLAN_LIMIT", upgradeUrl: "/pricing", max: plan.maxKeys },
        { status: 402 }
      );
    }
    return NextResponse.json({ error: "ERR" }, { status: 500 });
  }
}
