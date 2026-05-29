import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNumber(n: number, locale: string = "en") {
  return new Intl.NumberFormat(locale === "zh" ? "zh-CN" : "en-GB").format(n);
}

export function formatGBP(n: number, locale: string = "en") {
  return new Intl.NumberFormat(locale === "zh" ? "zh-CN" : "en-GB", {
    style: "currency",
    currency: "GBP",
    maximumFractionDigits: 0,
  }).format(n);
}

export function formatUSD(n: number, locale: string = "en") {
  return new Intl.NumberFormat(locale === "zh" ? "zh-CN" : "en-GB", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(n);
}

export function compactNumber(n: number, locale: string = "en") {
  return new Intl.NumberFormat(locale === "zh" ? "zh-CN" : "en-GB", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(n);
}

export function shortId(prefix = "id") {
  const r = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${r}`;
}
