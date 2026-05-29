"use client";

import * as React from "react";
import Link from "next/link";
import { useLocale } from "./locale-provider";
import { LocaleSwitcher } from "./locale-switcher";
import { Button } from "@/components/ui/button";

export function Header() {
  const { dict } = useLocale();
  const [isLoggedIn, setIsLoggedIn] = React.useState<boolean>(false);

  React.useEffect(() => {
    // demo: 客户端从 cookie 探测；真实集成会用 Clerk useUser()
    const has = document.cookie.split("; ").some((c) => c.startsWith("mondon_session="));
    setIsLoggedIn(has);
  }, []);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4">
        <Link href="/" className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-600 text-white font-bold">
            M
          </span>
          <span className="text-base font-semibold tracking-tight text-slate-900">
            Mondon
          </span>
        </Link>
        <nav className="hidden md:flex items-center gap-5 text-sm text-slate-700">
          <Link href="/pricing" className="hover:text-slate-900">
            {dict.nav.pricing}
          </Link>
          <Link href="/docs" className="hover:text-slate-900">
            {dict.nav.docs}
          </Link>
          <Link href="/solutions" className="hover:text-slate-900">
            {dict.nav.solutions}
          </Link>
          <Link href="/compliance" className="hover:text-slate-900">
            {dict.nav.compliance}
          </Link>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <LocaleSwitcher />
          {isLoggedIn ? (
            <>
              <Link href="/dashboard">
                <Button variant="outline" size="sm">
                  {dict.nav.dashboard}
                </Button>
              </Link>
              <form action="/api/session/logout" method="post">
                <Button type="submit" variant="ghost" size="sm">
                  {dict.nav.logout}
                </Button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="hidden sm:block">
                <Button variant="ghost" size="sm">
                  {dict.nav.login}
                </Button>
              </Link>
              <Link href="/signup">
                <Button size="sm">{dict.nav.signup}</Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
