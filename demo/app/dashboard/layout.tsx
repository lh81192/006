import Link from "next/link";
import { cookies } from "next/headers";
import { LOCALE_COOKIE, getDict } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n";
import { getSessionEmail } from "@/lib/session";
import { redirect } from "next/navigation";
import { getState } from "@/lib/mock-db";
import { Header } from "@/components/header";
import { LayoutDashboard, KeyRound, Receipt, BookOpen, Settings, HelpCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const email = getSessionEmail();
  if (!email) redirect("/login");
  const locale = (cookies().get(LOCALE_COOKIE)?.value as Locale) || "en";
  const dict = getDict(locale);
  const state = getState(email);

  const items = [
    { href: "/dashboard", label: locale === "zh" ? "控制台" : "Overview", Icon: LayoutDashboard },
    { href: "/dashboard/keys", label: locale === "zh" ? "API Key" : "API Keys", Icon: KeyRound },
    { href: "/dashboard/billing", label: locale === "zh" ? "账单" : "Billing", Icon: Receipt },
    { href: "/docs", label: dict.docs.title, Icon: BookOpen },
    { href: "/solutions", label: dict.nav.solutions, Icon: HelpCircle },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 lg:grid-cols-[220px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-24 space-y-1 rounded-2xl border border-slate-200 bg-white p-3 shadow-soft">
            <div className="px-3 pb-2 pt-1">
              <div className="text-xs font-medium uppercase tracking-wider text-slate-500">
                {dict.dashboard.yourPlan}
              </div>
              <div className="mt-1 flex items-center gap-2">
                <span className="text-sm font-semibold capitalize text-slate-900">
                  {state.user.plan}
                </span>
                {state.user.plan !== "enterprise" && (
                  <Badge tone="accent">
                    <Link href="/pricing">Upgrade</Link>
                  </Badge>
                )}
              </div>
            </div>
            <div className="h-px bg-slate-100" />
            {items.map((it) => (
              <Link
                key={it.href}
                href={it.href}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900"
              >
                <it.Icon className="h-4 w-4 text-slate-500" />
                {it.label}
              </Link>
            ))}
            <div className="h-px bg-slate-100" />
            <div className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-slate-500">
              <Settings className="h-4 w-4" />
              {state.user.email}
            </div>
          </div>
        </aside>
        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}
