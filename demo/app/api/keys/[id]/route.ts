import { NextResponse } from "next/server";
import { getSessionEmail } from "@/lib/session";
import { revokeKey } from "@/lib/mock-db";

// 真实集成对应：new-api DELETE /api/token/:id
export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  const email = getSessionEmail();
  if (!email) return NextResponse.json({ error: "UNAUTH" }, { status: 401 });
  try {
    revokeKey(email, params.id);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  }
}
