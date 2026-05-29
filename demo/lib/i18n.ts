import type { Dict } from "./dictionaries/en";
import { en } from "./dictionaries/en";
import { zh } from "./dictionaries/zh";

export type Locale = "en" | "zh";

export const dictionaries: Record<Locale, Dict> = { en, zh };

export function getDict(locale: Locale): Dict {
  return dictionaries[locale] ?? en;
}

export function otherLocale(l: Locale): Locale {
  return l === "en" ? "zh" : "en";
}

export const LOCALE_COOKIE = "mondon_locale";
