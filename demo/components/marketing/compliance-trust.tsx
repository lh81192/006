"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { useLocale } from "@/components/locale-provider";

export function ComplianceTrust() {
  const { dict } = useLocale();
  const d = dict.compliance;
  const [openIdx, setOpenIdx] = React.useState<number | null>(0);
  return (
    <section className="bg-slate-900 py-20 text-slate-100">
      <div className="mx-auto max-w-6xl px-4">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{d.heading}</h2>
          <p className="mt-3 text-slate-400">{d.sub}</p>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {d.badges.map((b) => (
            <div
              key={b.title}
              className="rounded-2xl border border-slate-700 bg-slate-800/60 p-5 text-center"
            >
              <div className="text-3xl">{b.emoji}</div>
              <div className="mt-2 text-sm font-medium">{b.title}</div>
            </div>
          ))}
        </div>

        <div className="mx-auto mt-10 max-w-3xl space-y-2">
          {d.faq.map((f, i) => {
            const open = openIdx === i;
            return (
              <div
                key={f.q}
                className="rounded-xl border border-slate-700 bg-slate-800/60"
              >
                <button
                  type="button"
                  onClick={() => setOpenIdx(open ? null : i)}
                  className="flex w-full items-center justify-between px-5 py-4 text-left"
                >
                  <span className="font-medium">{f.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`}
                  />
                </button>
                {open && (
                  <div className="px-5 pb-4 text-sm leading-6 text-slate-300">
                    {f.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4 text-sm">
          <a href="#" className="rounded-xl bg-white px-4 py-2 font-semibold text-slate-900 hover:bg-slate-100">
            {d.dpa}
          </a>
          <a href="/compliance" className="font-medium text-brand-300 hover:text-brand-200">
            {d.learn}
          </a>
        </div>
      </div>
    </section>
  );
}
