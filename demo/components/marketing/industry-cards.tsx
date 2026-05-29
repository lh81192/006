import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cookies } from "next/headers";
import { LOCALE_COOKIE, getDict } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n";

export function IndustryCards() {
  const locale = (cookies().get(LOCALE_COOKIE)?.value as Locale) || "en";
  const d = getDict(locale).industries;
  return (
    <section className="mx-auto max-w-6xl px-4 py-20">
      <div className="text-center">
        <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">{d.heading}</h2>
        <p className="mt-3 text-slate-600">{d.sub}</p>
      </div>
      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {d.items.map((it) => (
          <div
            key={it.tag}
            className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-soft
                       transition hover:-translate-y-0.5 hover:shadow-lg"
          >
            <div className="text-xs font-semibold uppercase tracking-wider text-brand-600">
              {it.tag}
            </div>
            <h3 className="mt-2 text-lg font-semibold text-slate-900">{it.title}</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">{it.body}</p>
            <div
              className="pointer-events-none absolute -right-12 -top-12 h-32 w-32 rounded-full
                         bg-gradient-to-br from-brand-100 to-accent-100 opacity-60"
              aria-hidden
            />
          </div>
        ))}
      </div>
      <div className="mt-10 text-center">
        <Link
          href="/solutions"
          className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700"
        >
          {d.cta}
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </section>
  );
}
