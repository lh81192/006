import { NextRequest, NextResponse } from "next/server";
import { addLead } from "@/lib/mock-db";

// 真实集成对应：BFF -> Postgres (leads 表) + 通知到 Slack / HubSpot。
// 详见开发文档 §6.3 与 §5.9（Solutions 表单转化）。
export async function POST(req: NextRequest) {
  let payload: Record<string, unknown> = {};
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }
  const email = String(payload.email || "").trim();
  if (!email || !email.includes("@")) {
    return NextResponse.json({ error: "email_required" }, { status: 422 });
  }
  const id = addLead(payload);
  return NextResponse.json({ ok: true, id });
}
