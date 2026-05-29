"use client";

import * as React from "react";
import Link from "next/link";
import { useLocale } from "@/components/locale-provider";
import { COMPARISON } from "@/lib/models";
import { Button } from "@/components/ui/button";
import { formatUSD, formatNumber } from "@/lib/utils";

export function PricingCompare() {
  const { dict, locale } = useLocale();
  const d = dict.pricingCompare;

  const [inputM, setInputM] = React.useState(50);
  const [outputM, setOutputM] = React.useState(20);

  // Mondon row vs GPT-5.4 row
  const mondon = COMPARISON.find((r) => r.isMondon)!;
  const gpt = COMPARISON.find((r) => r.model === "GPT-5.4")!;

  const mondonCost = inputM * mondon.inputPrice + outputM * mondon.outputPrice;
  const gptCost = inputM * gpt.inputPrice + outputM * gpt.outputPrice;
  const savings = Math.max(gptCost - mondonCost, 0);
  const factor = mondonCost > 0 ? gptCost / mondonCost : 0;

  return (
    <section className="bg-slate-50 py-20">
      <div className="mx-auto max-w-6xl px-4">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">{d.heading}</h2>
          <p className="mt-3 text-slate-600">{d.sub}</p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-5">
          <div className="lg:col-span-3 rounded-2xl bg-white p-2 shadow-soft ring-1 ring-slate-200 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wide text-slate-500">
                  <th className="px-4 py-3">Model</th>
                  <th className="px-4 py-3">{d.rows.input}</th>
                  <th className="px-4 py-3">{d.rows.output}</th>
                </tr>
              </thead>
              <tbody>
                {COMPARISON.map((r) => (
                  <tr
                    key={r.model}
                    className={
                      r.isMondon
                        ? "bg-accent-50/70 font-medium text-accent-700 ring-1 ring-accent-100"
                        : "border-t border-slate-100 text-slate-700"
                    }
                  >
                    <td className="px-4 py-3">{r.model}</td>
                    <td className="px-4 py-3 font-mono">{formatUSD(r.inputPrice, locale)}</td>
                    <td className="px-4 py-3 font-mono">{formatUSD(r.outputPrice, locale)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="lg:col-span-2 rounded-2xl bg-white p-6 shadow-soft ring-1 ring-slate-200">
            <div className="text-base font-semibold text-slate-900">{d.roi.heading}</div>
            <p className="mt-1 text-sm text-slate-600">{d.roi.sub}</p>
            <div className="mt-5 space-y-4">
              <Slider
                label={d.roi.inputLabel}
                value={inputM}
                onChange={setInputM}
                min={1}
                max={500}
              />
              <Slider
                label={d.roi.outputLabel}
                value={outputM}
                onChange={setOutputM}
                min={1}
                max={500}
              />
            </div>

            <div className="mt-6 rounded-xl bg-gradient-to-br from-brand-50 to-accent-50 p-5 ring-1 ring-brand-100">
              <div className="text-xs font-medium uppercase tracking-wide text-slate-500">
                {d.roi.savings}
              </div>
              <div className="mt-1 text-3xl font-bold text-slate-900">
                {formatUSD(savings, locale)}
                <span className="ml-1 align-baseline text-xs font-normal text-slate-500">
                  {d.roi.vs}
                </span>
              </div>
              <div className="mt-1 text-xs text-slate-500">
                Mondon {formatUSD(mondonCost, locale)} · GPT-5.4 {formatUSD(gptCost, locale)} ·{" "}
                <span className="font-medium text-accent-600">{factor.toFixed(1)}×</span>{" "}
                {locale === "zh" ? "便宜" : "cheaper"}
              </div>
            </div>

            <div className="mt-5">
              <Link href="/pricing">
                <Button className="w-full">{d.cta}</Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Slider({
  label,
  value,
  onChange,
  min,
  max,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
}) {
  return (
    <div>
      <div className="flex items-center justify-between">
        <label className="text-sm text-slate-700">{label}</label>
        <span className="text-sm font-mono text-slate-900">{formatNumber(value)}M</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-1 w-full accent-brand-600"
      />
    </div>
  );
}
