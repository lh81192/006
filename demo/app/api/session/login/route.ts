import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { SESSION_COOKIE, encodeEmail } from "@/lib/session";

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as {
    email?: string;
    password?: string;
    mode?: "signup" | "login";
  };
  const email = (body.email || "").trim().toLowerCase();
  const password = body.password || "";
  if (!email || password.length < 6) {
    return NextResponse.json({ error: "INVALID_INPUT" }, { status: 400 });
  }

  // 真实集成时：
  // 1. signup → Clerk SignUp API（或前端 <SignUp />）
  // 2. login  → Clerk SignIn API
  // 3. user.created webhook → BFF 调 new-api POST /api/user/ 创建 user
  //    并存 user_links(clerk_id, newapi_user_id, access_token)

  cookies().set(SESSION_COOKIE, encodeEmail(email), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return NextResponse.json({ ok: true, email });
}
