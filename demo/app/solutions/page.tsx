"use client";

import * as React from "react";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useLocale } from "@/components/locale-provider";
import { CheckCircle2, Search, Lightbulb, Rocket, ShipWheel, Calendar } from "lucide-react";

export default function SolutionsPage() {
  return (
    <>
      <Header />
      <main className="bg-white">
        <Header2 />
        <Process />
        <BookAndForm />
      </main>
      <Footer />
    </>
  );
}

function Header2() {
  const { dict } = useLocale();
  const d = dict.solutions;
  return (
    <section className="border-b border-slate-200 bg-gradient-to-b from-brand-50/60 to-white">
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
          {d.title}
        </h1>
        <p className="mt-4 text-lg text-slate-600">{d.sub}</p>
      </div>
    </section>
  );
}

function Process() {
  const { dict } = useLocale();
  const d = dict.solutions.process;
  const icons = [Search, Lightbulb, Rocket, ShipWheel];
  return (
    <section className="mx-auto max-w-6xl px-4 py-16">
      <h2 className="text-2xl font-semibold text-slate-900">{d.heading}</h2>
      <div className="mt-8 grid gap-4 md:grid-cols-4">
        {d.steps.map((s, i) => {
          const Icon = icons[i]!;
          return (
            <div
              key={s.title}
              className="relative rounded-2xl border border-slate-200 bg-white p-5 shadow-soft"
            >
              <div className="grid h-10 w-10 place-items-center rounded-lg bg-brand-50 text-brand-600">
                <Icon className="h-5 w-5" />
              </div>
              <div className="mt-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Step {i + 1}
              </div>
              <div className="mt-1 text-base font-semibold text-slate-900">{s.title}</div>
              <p className="mt-1 text-sm leading-6 text-slate-600">{s.body}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function BookAndForm() {
  const { dict } = useLocale();
  const d = dict.solutions;
  const [submitted, setSubmitted] = React.useState(false);
  const [pending, setPending] = React.useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    const fd = new FormData(e.currentTarget);
    const payload: Record<string, unknown> = {};
    fd.forEach((v, k) => {
      if (payload[k] !== undefined) {
        const cur = payload[k];
        payload[k] = Array.isArray(cur) ? [...cur, v] : [cur, v];
      } else {
        payload[k] = v;
      }
    });
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) setSubmitted(true);
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="mx-auto max-w-6xl px-4 pb-20">
      <div className="grid gap-8 lg:grid-cols-2">
        {/* 预约（mock Calendly） */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft">
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-brand-600" />
            <h3 className="text-lg font-semibold text-slate-900">{d.book.heading}</h3>
          </div>
          <p className="mt-2 text-sm text-slate-600">{d.book.body}</p>
          <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
            <Badge>Calendly · embedded placeholder</Badge>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {["10:00", "11:30", "14:00", "15:30", "16:30", "17:00"].map((t) => (
                <button
                  key={t}
                  className="rounded-lg border border-slate-200 bg-white px-2 py-2 text-sm font-medium hover:border-brand-600 hover:text-brand-600"
                >
                  {t}
                </button>
              ))}
            </div>
            <a className="mt-4 inline-block text-sm font-semibold text-brand-600" href="#">
              {d.book.cta} →
            </a>
          </div>
        </div>

        {/* 表单 */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft">
          <h3 className="text-lg font-semibold text-slate-900">{d.form.heading}</h3>
          {submitted ? (
            <div className="mt-6 flex items-start gap-3 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800 ring-1 ring-emerald-200">
              <CheckCircle2 className="mt-0.5 h-5 w-5 text-emerald-600 shrink-0" />
              <span>{d.form.success}</span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-4 grid gap-4">
              <div className="grid gap-1.5">
                <Label htmlFor="name">{d.form.name} *</Label>
                <Input id="name" name="name" required />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="email">{d.form.email} *</Label>
                <Input id="email" name="email" type="email" required />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="company">{d.form.company} *</Label>
                <Input id="company" name="company" required />
              </div>
              <div className="grid gap-1.5">
                <Label>{d.form.needs} *</Label>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {d.form.needsOptions.map((o) => (
                    <label
                      key={o}
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm"
                    >
                      <input type="checkbox" name="needs" value={o} className="accent-brand-600" />
                      {o}
                    </label>
                  ))}
                </div>
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="teamSize">{d.form.teamSize} *</Label>
                <Select id="teamSize" name="teamSize" required defaultValue="">
                  <option value="" disabled>—</option>
                  {d.form.teamSizeOptions.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="budget">{d.form.budget}</Label>
                <Select id="budget" name="budget" defaultValue="">
                  <option value="">—</option>
                  {d.form.budgetOptions.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="notes">{d.form.notes}</Label>
                <Textarea id="notes" name="notes" />
              </div>
              <Button type="submit" disabled={pending}>
                {d.form.submit}
              </Button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
