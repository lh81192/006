"use client";

import { Languages } from "lucide-react";
import { useLocale } from "./locale-provider";

export function LocaleSwitcher() {
  const { locale, setLocale } = useLocale();
  return (
    <button
      type="button"
      onClick={() => setLocale(locale === "en" ? "zh" : "en")}
      className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium
                 text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"
      aria-label="Switch language"
    >
      <Languages className="h-4 w-4" />
      <span className="font-semibold">{locale === "en" ? "EN" : "中文"}</span>
      <span className="text-slate-400">|</span>
      <span className="text-slate-400">{locale === "en" ? "中文" : "EN"}</span>
    </button>
  );
}
