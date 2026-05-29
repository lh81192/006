// 极简 cookie-based 会话。仅用于 demo —— 真实生产环境对应 Clerk session。
import { cookies } from "next/headers";

export const SESSION_COOKIE = "mondon_session";

export function getSessionEmail(): string | null {
  const v = cookies().get(SESSION_COOKIE)?.value;
  if (!v) return null;
  try {
    return Buffer.from(v, "base64").toString("utf8") || null;
  } catch {
    return null;
  }
}

export function encodeEmail(email: string) {
  return Buffer.from(email, "utf8").toString("base64");
}
