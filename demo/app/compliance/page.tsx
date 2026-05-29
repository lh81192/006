import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { cookies } from "next/headers";
import { LOCALE_COOKIE, getDict } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n";
import { ShieldCheck, MapPin, FileText, Ban, Download, Mail, Building2 } from "lucide-react";

export default function CompliancePage() {
  const locale = (cookies().get(LOCALE_COOKIE)?.value as Locale) || "en";
  const d = getDict(locale).compliancePage;
  const icons = [MapPin, Building2, ShieldCheck, FileText, Ban, FileText, Mail];
  return (
    <>
      <Header />
      <main className="bg-white">
        <section className="border-b border-slate-200 bg-gradient-to-b from-brand-50/60 to-white">
          <div className="mx-auto max-w-3xl px-4 py-16 text-center">
            <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
              {d.title}
            </h1>
            <p className="mt-4 text-lg text-slate-600">{d.sub}</p>
          </div>
        </section>

        <section className="mx-auto max-w-3xl px-4 py-16">
          <div className="space-y-6">
            {d.items.map((it, i) => {
              const Icon = icons[i] ?? FileText;
              return (
                <article
                  key={it.title}
                  className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-soft"
                >
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-slate-900">{it.title}</h2>
                    <p className="mt-1 text-sm leading-6 text-slate-600">{it.body}</p>
                    {"link" in it && it.link && (
                      <a
                        href="#"
                        className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-700"
                      >
                        <Download className="h-3.5 w-3.5" />
                        {it.link}
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
