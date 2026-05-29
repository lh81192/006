"use client";

import * as React from "react";
import type { Locale } from "@/lib/i18n";
import { dictionaries } from "@/lib/i18n";

interface LocaleCtx {
  locale: Locale;
  dict: (typeof dictionaries)["en"];
  setLocale: (l: Locale) => void;
}

const Ctx = React.createContext<LocaleCtx | null>(null);

export function LocaleProvider({
  initialLocale,
  children,
}: {
  initialLocale: Locale;
  children: React.ReactNode;
}) {
  const [locale, setLocaleState] = React.useState<Locale>(initialLocale);
  const setLocale = React.useCallback((l: Locale) => {
    setLocaleState(l);
    // 写 cookie，1 年有效
    document.cookie = `mondon_locale=${l}; path=/; max-age=${60 * 60 * 24 * 365}`;
    // 服务端 Header/Footer/营销页中的文案也需要刷新
    if (typeof window !== "undefined") window.location.reload();
  }, []);
  const value = React.useMemo<LocaleCtx>(
    () => ({ locale, dict: dictionaries[locale], setLocale }),
    [locale, setLocale]
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useLocale() {
  const ctx = React.useContext(Ctx);
  if (!ctx) throw new Error("useLocale outside provider");
  return ctx;
}
