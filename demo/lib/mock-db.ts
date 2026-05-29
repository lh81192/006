// 简易的进程内"DB"，仅用于本地 demo。
// 在真实架构中，这部分等价于 BFF 的 Postgres + new-api 的 MySQL（见开发文档 §6.3 / §8）。
// 重启 dev server 数据会清空，这是有意为之 —— 方便每次跑通完整流程。

import type { PlanKey } from "./models";

export interface DemoUser {
  email: string;
  name: string;
  plan: PlanKey;
  // 模拟 token 配额（百万）
  monthlyAllowanceM: number;
  // 已用百万 tokens（演示用，会随调用增长）
  usedM: number;
}

export interface ApiKey {
  id: string;
  name: string;
  prefix: string;       // sk-mondon-xxxx 前 12 位
  fullKey?: string;     // 仅在创建后短暂保留一次
  createdAt: string;
  lastUsedAt: string | null;
  status: "active" | "revoked";
}

export interface CallLog {
  id: string;
  at: string;
  model: string;
  tokens: number;
  latencyMs: number;
}

interface UserState {
  user: DemoUser;
  keys: ApiKey[];
  logs: CallLog[];
}

const store = new Map<string, UserState>();

const DEFAULT_PLAN: PlanKey = "growth";

function defaultUser(email: string): DemoUser {
  return {
    email,
    name: deriveName(email),
    plan: DEFAULT_PLAN,
    monthlyAllowanceM: 500, // Growth 5 亿 = 500M
    usedM: pseudoRandomInRange(email, 30, 220), // 模拟一些已用量
  };
}

function deriveName(email: string) {
  const local = email.split("@")[0] ?? "user";
  return local
    .split(/[\.\-_]/)
    .filter(Boolean)
    .map((s) => s[0]!.toUpperCase() + s.slice(1))
    .join(" ");
}

function pseudoRandomInRange(seed: string, min: number, max: number) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  const v = (h % 1000) / 1000;
  return Math.floor(min + v * (max - min));
}

function pseudoLogs(seed: string): CallLog[] {
  const models = ["qwen3.6-plus", "qwen3.6-flash", "deepseek-v4-pro", "kimi-k2.6"];
  const out: CallLog[] = [];
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  for (let i = 0; i < 5; i++) {
    h = (h * 1103515245 + 12345) >>> 0;
    const idx = h % models.length;
    const tokens = 200 + (h % 3800);
    const latency = 320 + (h % 1400);
    const minutesAgo = 5 + i * 17 + (h % 11);
    out.push({
      id: `log_${i}_${(h % 1e6).toString(36)}`,
      at: new Date(Date.now() - minutesAgo * 60_000).toISOString(),
      model: models[idx]!,
      tokens,
      latencyMs: latency,
    });
  }
  return out;
}

export function getState(email: string): UserState {
  let s = store.get(email);
  if (!s) {
    s = { user: defaultUser(email), keys: [], logs: pseudoLogs(email) };
    store.set(email, s);
  }
  return s;
}

export function listKeys(email: string): ApiKey[] {
  return getState(email).keys.map((k) => ({ ...k, fullKey: undefined }));
}

export function createKey(email: string, name: string | undefined, limit: number): ApiKey {
  const s = getState(email);
  if (limit !== -1 && s.keys.filter((k) => k.status === "active").length >= limit) {
    throw new Error("PLAN_LIMIT");
  }
  const id = `key_${Math.random().toString(36).slice(2, 10)}`;
  const fullKey = `sk-mondon-${Math.random().toString(36).slice(2, 10)}${Math.random().toString(36).slice(2, 10)}${Math.random().toString(36).slice(2, 6)}`;
  const k: ApiKey = {
    id,
    name: (name || "Untitled key").slice(0, 64),
    prefix: fullKey.slice(0, 14),
    fullKey,
    createdAt: new Date().toISOString(),
    lastUsedAt: null,
    status: "active",
  };
  s.keys.unshift(k);
  return { ...k };
}

export function revokeKey(email: string, id: string) {
  const s = getState(email);
  const k = s.keys.find((x) => x.id === id);
  if (!k) throw new Error("NOT_FOUND");
  k.status = "revoked";
}

export function usageSummary(email: string) {
  const s = getState(email);
  const usedM = s.user.usedM;
  const allowanceM = s.user.monthlyAllowanceM;
  const remainingM = Math.max(allowanceM - usedM, 0);
  const calls = pseudoRandomInRange(email + ":calls", 1200, 18600);
  const byModel = [
    { model: "qwen3.6-plus", calls: Math.floor(calls * 0.45), tokensM: usedM * 0.5, costGBP: usedM * 0.5 * 0.4 },
    { model: "qwen3.6-flash", calls: Math.floor(calls * 0.31), tokensM: usedM * 0.28, costGBP: usedM * 0.28 * 0.12 },
    { model: "deepseek-v4-pro", calls: Math.floor(calls * 0.14), tokensM: usedM * 0.14, costGBP: usedM * 0.14 * 0.55 },
    { model: "kimi-k2.6", calls: Math.floor(calls * 0.1), tokensM: usedM * 0.08, costGBP: usedM * 0.08 * 0.5 },
  ];
  return { usedM, allowanceM, remainingM, calls, byModel };
}

export function recentLogs(email: string): CallLog[] {
  return getState(email).logs.slice(0, 5);
}

export function setPlan(email: string, plan: PlanKey, allowanceM: number) {
  const s = getState(email);
  s.user.plan = plan;
  s.user.monthlyAllowanceM = allowanceM;
}

// 模拟历史发票
export function invoiceHistory(email: string) {
  const monthlyPrice = ({ starter: 99, growth: 499, business: 1999, enterprise: 1999 } as Record<PlanKey, number>)[
    getState(email).user.plan
  ];
  const now = new Date();
  const items = [] as Array<{ id: string; date: string; amountGBP: number; status: "paid"; url: string }>;
  for (let i = 0; i < 4; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    items.push({
      id: `inv_${d.getFullYear()}${(d.getMonth() + 1).toString().padStart(2, "0")}`,
      date: d.toISOString(),
      amountGBP: monthlyPrice,
      status: "paid",
      url: "#",
    });
  }
  return items;
}

// 收集 leads（解决方案表单）
const leads: Array<Record<string, unknown> & { receivedAt: string }> = [];
export function addLead(payload: Record<string, unknown>) {
  leads.push({ ...payload, receivedAt: new Date().toISOString() });
  return leads.length;
}
export function listLeads() {
  return leads.slice();
}
