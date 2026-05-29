import Link from "next/link";
import { cookies } from "next/headers";
import { LOCALE_COOKIE, getDict } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n";
import { getSessionEmail } from "@/lib/session";
import { getState, recentLogs, usageSummary } from "@/lib/mock-db";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Activity,
  Gauge,
  PhoneCall,
  Wallet,
  KeyRound,
  BookOpen,
  ArrowUpRight,
  LifeBuoy,
  CheckCircle2,
  Circle,
} from "lucide-react";
import { compactNumber, formatNumber } from "@/lib/utils";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: { checkout?: string; plan?: string };
}) {
  const email = getSessionEmail()!;
  const locale = (cookies().get(LOCALE_COOKIE)?.value as Locale) || "en";
  const d = getDict(locale).dashboard;
  const state = getState(email);
  const u = usageSummary(email);
  const recent = recentLogs(email);

  const usedPct = Math.min(100, Math.round((u.usedM / u.allowanceM) * 100));
  const isHigh = usedPct >= 80;

  return (
    <div className="space-y-6">
      {searchParams.checkout === "success" && (
        <div className="rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-800 ring-1 ring-emerald-200">
          ✅ Checkout successful — you're now on the{" "}
          <span className="font-semibold capitalize">{searchParams.plan}</span> plan. (In production: triggered by{" "}
          <code className="rounded bg-white/70 px-1 font-mono">checkout.session.completed</code> webhook.)
        </div>
      )}

      {/* 顶部欢迎栏 */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {d.welcome}, {state.user.name}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {locale === "zh" ? "你当前是" : "You're on the"}{" "}
            <Badge tone="brand">{state.user.plan}</Badge> {d.yourPlan}.
          </p>
        </div>
        <Link href="/pricing">
          <Button variant="outline" size="sm">
            <ArrowUpRight className="h-4 w-4" />
            {d.links.upgrade}
          </Button>
        </Link>
      </div>

      {/* 用量概览 4 卡 */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={<Activity className="h-4 w-4" />}
          label={d.usage.tokensUsed}
          value={`${formatNumber(u.usedM, locale)}M`}
        />
        <StatCard
          icon={<Gauge className="h-4 w-4" />}
          label={d.usage.tokensLeft}
          value={`${formatNumber(u.remainingM, locale)}M`}
        />
        <StatCard
          icon={<PhoneCall className="h-4 w-4" />}
          label={d.usage.calls}
          value={compactNumber(u.calls, locale)}
        />
        <StatCard
          icon={<Wallet className="h-4 w-4" />}
          label={d.usage.plan}
          value={state.user.plan}
        />
      </div>

      {/* 进度条 */}
      <Card className="p-6">
        <div className="flex items-center justify-between text-sm text-slate-700">
          <span>{d.progress.replace("{used}", String(usedPct))}</span>
          <span className="font-mono text-slate-500">
            {formatNumber(u.usedM, locale)}M / {formatNumber(u.allowanceM, locale)}M
          </span>
        </div>
        <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full ${isHigh ? "bg-red-500" : "bg-brand-600"}`}
            style={{ width: `${usedPct}%` }}
          />
        </div>
        {isHigh && (
          <p className="mt-2 text-xs text-red-600">
            ⚠️ Approaching your quota. Consider upgrading to avoid interruption.
          </p>
        )}
      </Card>

      {/* 快速开始 */}
      <Card className="p-6">
        <h2 className="text-base font-semibold text-slate-900">{d.quickstart.heading}</h2>
        <ul className="mt-4 space-y-3">
          {d.quickstart.steps.map((s, i) => {
            const done = i === 0 ? state.keys.length > 0 : i === 1 ? recent.length > 0 : recent.length > 0;
            return (
              <li key={s} className="flex items-center gap-3 text-sm">
                {done ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                ) : (
                  <Circle className="h-5 w-5 text-slate-300" />
                )}
                <span className={done ? "text-slate-500 line-through" : "text-slate-800"}>{s}</span>
              </li>
            );
          })}
        </ul>
        <div className="mt-5 flex gap-2">
          <Link href="/dashboard/keys">
            <Button size="sm">
              <KeyRound className="h-4 w-4" />
              {d.links.keys}
            </Button>
          </Link>
          <Link href="/docs">
            <Button size="sm" variant="outline">
              <BookOpen className="h-4 w-4" />
              {d.links.docs}
            </Button>
          </Link>
        </div>
      </Card>

      {/* 最近调用 */}
      <Card className="p-6">
        <h2 className="text-base font-semibold text-slate-900">{d.recent.heading}</h2>
        {recent.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">{d.recent.empty}</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-left text-xs uppercase tracking-wide text-slate-500">
                  {d.recent.cols.map((c) => (
                    <th key={c} className="px-2 py-2">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recent.map((r) => (
                  <tr key={r.id} className="border-b border-slate-50 text-slate-700">
                    <td className="px-2 py-2 text-slate-500">
                      {new Date(r.at).toLocaleString(locale === "zh" ? "zh-CN" : "en-GB")}
                    </td>
                    <td className="px-2 py-2 font-mono">{r.model}</td>
                    <td className="px-2 py-2 font-mono">{formatNumber(r.tokens, locale)}</td>
                    <td className="px-2 py-2 font-mono">{r.latencyMs}ms</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* 快捷入口 */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <QuickLink href="/dashboard/keys" icon={<KeyRound className="h-4 w-4" />} label={d.links.keys} />
        <QuickLink href="/docs" icon={<BookOpen className="h-4 w-4" />} label={d.links.docs} />
        <QuickLink href="/pricing" icon={<ArrowUpRight className="h-4 w-4" />} label={d.links.upgrade} />
        <QuickLink href="/solutions" icon={<LifeBuoy className="h-4 w-4" />} label={d.links.support} />
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <Card className="p-5">
      <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
        {icon}
        {label}
      </div>
      <div className="mt-2 text-2xl font-bold text-slate-900">{value}</div>
    </Card>
  );
}

function QuickLink({
  href,
  icon,
  label,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <Link
      href={href}
      className="group flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-sm font-medium text-slate-800 shadow-soft transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand-50 text-brand-600">
        {icon}
      </span>
      <span>{label}</span>
      <ArrowUpRight className="ml-auto h-4 w-4 text-slate-300 group-hover:text-slate-500" />
    </Link>
  );
}
