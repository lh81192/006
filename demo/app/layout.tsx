import type { Metadata } from "next";
import { cookies } from "next/headers";
import { LOCALE_COOKIE, getDict } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n";
import { LocaleProvider } from "@/components/locale-provider";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const locale = (cookies().get(LOCALE_COOKIE)?.value as Locale) || "en";
  const dict = getDict(locale);
  return {
    title: dict.meta.title,
    description: dict.meta.description,
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = (cookies().get(LOCALE_COOKIE)?.value as Locale) || "en";
  return (
    <html lang={locale === "zh" ? "zh-CN" : "en-GB"}>
      <body>
        <LocaleProvider initialLocale={locale}>{children}</LocaleProvider>
      </body>
    </html>
  );
}
