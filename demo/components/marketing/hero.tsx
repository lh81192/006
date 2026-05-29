import Link from "next/link";
import { ArrowRight, Sparkles, Check } from "lucide-react";
import { cookies } from "next/headers";
import { LOCALE_COOKIE, getDict } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function Hero() {
  const locale = (cookies().get(LOCALE_COOKIE)?.value as Locale) || "en";
  const dict = getDict(locale).hero;

  return (
    <section className="relative overflow-hidden border-b border-slate-200">
      <div className="absolute inset-0 bg-hero-radial" aria-hidden />
      <div className="absolute inset-0 bg-grid opacity-50" aria-hidden />
      <div className="relative mx-auto max-w-6xl px-4 py-20 sm:py-28">
        <div className="mx-auto max-w-3xl text-center">
          <Badge tone="brand" className="mx-auto">
            <Sparkles className="h-3 w-3" />
            Mondon AI Gateway · v0.1 demo
          </Badge>
          <h1 className="mt-6 text-4xl font-bold tracking-tight text-slate-900 sm:text-6xl">
            {dict.title}{" "}
            <span className="text-brand-600">{dict.titleAccent}</span>
          </h1>
          <p className="mt-6 text-lg leading-7 text-slate-600">{dict.subtitle}</p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link href="/signup">
              <Button size="lg">
                {dict.ctaPrimary} <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/solutions">
              <Button size="lg" variant="secondary">
                {dict.ctaSecondary}
              </Button>
            </Link>
          </div>
          <div className="mx-auto mt-8 inline-flex max-w-xl items-center gap-2 rounded-xl
                          bg-amber-50 px-4 py-2 text-sm font-medium text-amber-900 ring-1 ring-amber-200">
            <span className="text-amber-600">$</span>
            <span>{dict.priceShock}</span>
          </div>
        </div>

        <ul className="mt-14 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs font-medium text-slate-500">
          {dict.trust.map((t) => (
            <li key={t} className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 text-emerald-500" />
              {t}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
