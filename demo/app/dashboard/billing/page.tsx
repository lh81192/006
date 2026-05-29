import { cookies } from "next/headers";
import { LOCALE_COOKIE, getDict } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n";
import { getSessionEmail } from "@/lib/session";
import { getState, invoiceHistory, usageSummary } from "@/lib/mock-db";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Download, CreditCard, ExternalLink } from "lucide-react";
import { formatGBP, formatNumber } from "@/lib/utils";
import Link from "next/link";

export default function BillingPage() {
  const email = getSessionEmail()!;
  const locale = (cookies().get(LOCALE_COOKIE)?.value as Locale) || "en";
  const d = getDict(locale).billing;
  const s = getState(email);
  const u = usageSummary(email);
  const invoices = invoiceHistory(email);

  const nextChargeDate = new Date();
  nextChargeDate.setMonth(nextChargeDate.getMonth() + 1);
  nextChargeDate.setDate(1);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">{d.title}</h1>

      {/* Current plan */}
      <Card className="p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-xs font-medium uppercase tracking-wide text-slate-500">
              {d.currentPlan}
            </div>
            <div className="mt-1 flex items-center gap-3">
              <span className="text-xl font-bold capitalize text-slate-900">{s.user.plan}</span>
              <Badge tone="brand">Active</Badge>
            </div>
            <div className="mt-2 text-sm text-slate-600">
              {d.nextCharge}:{" "}
              <span className="font-medium text-slate-900">
                {nextChargeDate.toLocaleDateString(locale === "zh" ? "zh-CN" : "en-GB", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </span>
            </div>
          </div>
          <div className="flex gap-2">
            <Link href="/pricing">
              <Button variant="outline">{d.upgrade}</Button>
            </Link>
            <a href="#" className="inline-block">
              <Button>
                <CreditCard className="h-4 w-4" />
                {d.manage}
              </Button>
            </a>
          </div>
        </div>
        <p className="mt-4 text-xs text-slate-500">{d.cancelHint}</p>
      </Card>

      {/* Usage by model */}
      <Card className="p-6">
        <h2 className="text-base font-semibold text-slate-900">{d.monthUsage}</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-left text-xs uppercase tracking-wide text-slate-500">
                {d.cols.map((c) => (
                  <th key={c} className="px-2 py-2">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {u.byModel.map((r) => (
                <tr key={r.model} className="border-b border-slate-50 text-slate-700">
                  <td className="px-2 py-2 font-mono">{r.model}</td>
                  <td className="px-2 py-2 font-mono">{formatNumber(r.calls, locale)}</td>
                  <td className="px-2 py-2 font-mono">{r.tokensM.toFixed(1)}M</td>
                  <td className="px-2 py-2 font-mono">{formatGBP(r.costGBP, locale)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Invoice history */}
      <Card className="p-6">
        <h2 className="text-base font-semibold text-slate-900">{d.history}</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-left text-xs uppercase tracking-wide text-slate-500">
                {d.invoiceCols.map((c) => (
                  <th key={c} className="px-2 py-2">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv.id} className="border-b border-slate-50 text-slate-700">
                  <td className="px-2 py-2 text-slate-500">
                    {new Date(inv.date).toLocaleDateString(locale === "zh" ? "zh-CN" : "en-GB", {
                      year: "numeric",
                      month: "long",
                    })}
                  </td>
                  <td className="px-2 py-2 font-mono">{formatGBP(inv.amountGBP, locale)}</td>
                  <td className="px-2 py-2">
                    <Badge tone="success">{d.paid}</Badge>
                  </td>
                  <td className="px-2 py-2">
                    <a
                      href={inv.url}
                      className="inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:text-brand-700"
                    >
                      <Download className="h-3.5 w-3.5" />
                      {d.download}
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-4 text-xs text-slate-500">
          <ExternalLink className="mr-1 inline h-3 w-3 align-text-bottom" />
          In production: served by Stripe API → <code className="rounded bg-slate-100 px-1">invoices.list</code>
        </div>
      </Card>
    </div>
  );
}
