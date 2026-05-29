"use client";

import * as React from "react";
import Link from "next/link";
import { Check, X, ChevronDown } from "lucide-react";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLocale } from "@/components/locale-provider";
import { PLANS, FEATURE_MATRIX, type PlanKey } from "@/lib/models";

export default function PricingPage() {
  return (
    <>
      <Header />
      <main className="bg-slate-50">
        <Plans />
        <FeatureMatrix />
        <Faq />
      </main>
      <Footer />
    </>
  );
}

function Plans() {
  const { dict, locale } = useLocale();
  const d = dict.pricing;
  const [interval, setInterval] = React.useState<"month" | "year">("month");

  const items: Array<{
    key: PlanKey;
    name: string;
    price: string;
    tokens: string;
    diff: string;
    cta: string;
    badge?: string;
    highlight?: boolean;
  }> = [
    { key: "starter", name: d.plans.starter.name, price: d.plans.starter.price, tokens: d.plans.starter.tokens, diff: d.plans.starter.diff, cta: d.plans.starter.cta },
    { key: "growth", name: d.plans.growth.name, price: d.plans.growth.price, tokens: d.plans.growth.tokens, diff: d.plans.growth.diff, cta: d.plans.growth.cta, badge: d.plans.growth.badge, highlight: true },
    { key: "business", name: d.plans.business.name, price: d.plans.business.price, tokens: d.plans.business.tokens, diff: d.plans.business.diff, cta: d.plans.business.cta },
    { key: "enterprise", name: d.plans.enterprise.name, price: d.plans.enterprise.price, tokens: d.plans.enterprise.tokens, diff: d.plans.enterprise.diff, cta: d.plans.enterprise.cta },
  ];

  return (
    <section className="border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-16 text-center">
        <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">{d.heading}</h1>
        <p className="mt-3 text-slate-600">{d.sub}</p>

        <div className="mt-8 inline-flex items-center rounded-xl bg-slate-100 p-1 ring-1 ring-slate-200">
          <button
            onClick={() => setInterval("month")}
            className={`rounded-lg px-4 py-1.5 text-sm font-medium ${
              interval === "month" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
            }`}
          >
            {d.monthly}
          </button>
          <button
            onClick={() => setInterval("year")}
            className={`rounded-lg px-4 py-1.5 text-sm font-medium ${
              interval === "year" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
            }`}
          >
            {d.yearly}
          </button>
        </div>

        <div className="mt-12 grid gap-6 text-left md:grid-cols-2 lg:grid-cols-4">
          {items.map((it) => {
            const plan = PLANS[it.key];
            const displayPrice =
              plan.monthlyPriceGBP === 0
                ? it.price
                : interval === "year"
                ? formatGBP(Math.round(plan.monthlyPriceGBP * 12 * (1 - plan.yearlyDiscount)), locale)
                : it.price;
            const suffix =
              plan.monthlyPriceGBP === 0 ? "" : interval === "year" ? `/ ${locale === "zh" ? "年" : "yr"}` : d.perMonth;
            return (
              <div
                key={it.key}
                className={
                  it.highlight
                    ? "relative rounded-2xl border-2 border-brand-600 bg-white p-6 shadow-md"
                    : "rounded-2xl border border-slate-200 bg-white p-6 shadow-soft"
                }
              >
                {it.badge && (
                  <Badge tone="brand" className="absolute -top-3 left-1/2 -translate-x-1/2">
                    {it.badge}
                  </Badge>
                )}
                <div className="text-base font-semibold text-slate-900">{it.name}</div>
                <div className="mt-3 flex items-baseline gap-1">
                  <span className="text-3xl font-bold text-slate-900">{displayPrice}</span>
                  {suffix && <span className="text-sm text-slate-500">{suffix}</span>}
                </div>
                <div className="mt-1 text-xs text-slate-500">{it.tokens}</div>
                <div className="mt-4 text-sm text-slate-700">{it.diff}</div>

                <form action="/api/billing/checkout" method="post" className="mt-6">
                  <input type="hidden" name="plan" value={it.key} />
                  <input type="hidden" name="interval" value={interval} />
                  <Button
                    type="submit"
                    variant={it.highlight ? "primary" : "outline"}
                    className="w-full"
                  >
                    {it.cta}
                  </Button>
                </form>
              </div>
            );
          })}
        </div>

        <p className="mt-10 text-sm text-slate-500">{d.value}</p>
      </div>
    </section>
  );
}

function formatGBP(n: number, locale: string) {
  return new Intl.NumberFormat(locale === "zh" ? "zh-CN" : "en-GB", {
    style: "currency",
    currency: "GBP",
    maximumFractionDigits: 0,
  }).format(n);
}

function FeatureMatrix() {
  const { dict } = useLocale();
  const d = dict.pricing;
  return (
    <section className="mx-auto max-w-6xl px-4 py-16">
      <h2 className="text-xl font-semibold text-slate-900">{d.matrix}</h2>
      <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-soft">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <th className="px-4 py-3">Feature</th>
              <th className="px-4 py-3">{d.plans.starter.name}</th>
              <th className="px-4 py-3">{d.plans.growth.name}</th>
              <th className="px-4 py-3">{d.plans.business.name}</th>
              <th className="px-4 py-3">{d.plans.enterprise.name}</th>
            </tr>
          </thead>
          <tbody>
            {FEATURE_MATRIX.map((row) => (
              <tr key={row.label} className="border-t border-slate-100 text-slate-700">
                <td className="px-4 py-3">{row.label}</td>
                {(["starter", "growth", "business", "enterprise"] as PlanKey[]).map((k) => (
                  <td key={k} className="px-4 py-3">
                    {typeof row.values[k] === "boolean" ? (
                      row.values[k] ? (
                        <Check className="h-4 w-4 text-emerald-500" />
                      ) : (
                        <X className="h-4 w-4 text-slate-300" />
                      )
                    ) : (
                      <span className="text-sm text-slate-700">{row.values[k] as string}</span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function Faq() {
  const { dict } = useLocale();
  const d = dict.pricing.faq;
  const [open, setOpen] = React.useState<number | null>(0);
  return (
    <section className="mx-auto max-w-3xl px-4 pb-20">
      <h2 className="text-xl font-semibold text-slate-900">FAQ</h2>
      <div className="mt-4 space-y-2">
        {d.map((f, i) => {
          const isOpen = open === i;
          return (
            <div key={f.q} className="rounded-xl border border-slate-200 bg-white">
              <button
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-medium text-slate-900"
              >
                {f.q}
                <ChevronDown
                  className={`h-4 w-4 text-slate-500 transition-transform ${isOpen ? "rotate-180" : ""}`}
                />
              </button>
              {isOpen && <div className="px-4 pb-4 text-sm leading-6 text-slate-600">{f.a}</div>}
            </div>
          );
        })}
      </div>
    </section>
  );
}
