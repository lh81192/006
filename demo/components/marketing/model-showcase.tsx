"use client";

import { ArrowRight, Crown } from "lucide-react";
import Link from "next/link";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { MODELS } from "@/lib/models";
import { useLocale } from "@/components/locale-provider";

export function ModelShowcase() {
  const { dict, locale } = useLocale();
  const d = dict.models;
  const cap = d.capability;

  const tabs: Array<{ key: "text" | "video" | "audio"; label: string }> = [
    { key: "text", label: d.tabs.text },
    { key: "video", label: d.tabs.video },
    { key: "audio", label: d.tabs.audio },
  ];

  return (
    <section className="mx-auto max-w-6xl px-4 py-20">
      <div className="text-center">
        <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">{d.heading}</h2>
        <p className="mt-3 text-slate-600">{d.sub}</p>
      </div>

      <div className="mt-10 flex justify-center">
        <Tabs defaultValue="text">
          <TabsList>
            {tabs.map((t) => (
              <TabsTrigger key={t.key} value={t.key}>
                {t.label}
              </TabsTrigger>
            ))}
          </TabsList>

          {tabs.map((t) => (
            <TabsContent key={t.key} value={t.key}>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {MODELS.filter((m) => m.modality === t.key).map((m) => (
                  <div
                    key={m.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft transition hover:shadow-md"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-base font-semibold text-slate-900">{m.name}</div>
                        <div className="mt-0.5 text-xs text-slate-500">{m.id}</div>
                      </div>
                      {m.highlight === "competitor-cant" && (
                        <Badge tone="accent" className="shrink-0">
                          <Crown className="h-3 w-3" />
                          {locale === "zh" ? "竞品无法替代" : "Unique to us"}
                        </Badge>
                      )}
                      {m.highlight === "uk-bpo" && (
                        <Badge tone="brand" className="shrink-0">
                          {locale === "zh" ? "英国 BPO 首选" : "UK BPO pick"}
                        </Badge>
                      )}
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {m.capabilities.map((c) => (
                        <span
                          key={c}
                          className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600"
                        >
                          {(cap as Record<string, string>)[c]}
                        </span>
                      ))}
                      {m.contextWindow && (
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                          {(m.contextWindow / 1000).toLocaleString()}K
                        </span>
                      )}
                    </div>

                    <div className="mt-4 flex items-baseline gap-3">
                      {m.modality === "text" ? (
                        <>
                          <span className="text-sm font-mono text-slate-900">
                            ${m.inputPricePerM} <span className="text-slate-400">/M in</span>
                          </span>
                          <span className="text-sm font-mono text-slate-700">
                            ${m.outputPricePerM} <span className="text-slate-400">/M out</span>
                          </span>
                        </>
                      ) : m.modality === "video" ? (
                        <span className="text-sm font-mono text-slate-900">
                          ¥{m.unitPrice} <span className="text-slate-400">{dict.common.perSecond}</span>
                        </span>
                      ) : (
                        <span className="text-sm font-mono text-slate-900">
                          ${m.unitPrice} <span className="text-slate-400">/ 1K chars</span>
                        </span>
                      )}
                    </div>

                    <Link
                      href={`/docs#${m.id}`}
                      className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-700"
                    >
                      {dict.common.learnMore}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                ))}
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </div>

      <div className="mt-10 text-center">
        <Link
          href="/docs"
          className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700"
        >
          {d.seeAll}
        </Link>
      </div>
    </section>
  );
}
