import { cookies } from "next/headers";
import { LOCALE_COOKIE, getDict } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n";

export function FeatureGrid() {
  const locale = (cookies().get(LOCALE_COOKIE)?.value as Locale) || "en";
  const d = getDict(locale).features;
  return (
    <section className="mx-auto max-w-6xl px-4 py-20">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">{d.heading}</h2>
        <p className="mt-3 text-slate-600">{d.sub}</p>
      </div>
      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {d.items.map((it) => (
          <div
            key={it.title}
            className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-soft
                       transition hover:-translate-y-0.5 hover:shadow-lg"
          >
            <div className="grid h-12 w-12 place-items-center rounded-xl bg-brand-50 text-2xl">
              {it.emoji}
            </div>
            <h3 className="mt-4 text-lg font-semibold text-slate-900">{it.title}</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">{it.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
