"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { useLocale } from "@/components/locale-provider";

export function AuthForm({ mode }: { mode: "signup" | "login" }) {
  const { dict } = useLocale();
  const d = mode === "signup" ? dict.signup : dict.login;
  const router = useRouter();
  const [pending, setPending] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setPending(true);
    const fd = new FormData(e.currentTarget);
    const email = String(fd.get("email") || "").trim();
    const password = String(fd.get("password") || "");
    if (!email || password.length < 6) {
      setError("Email + 6 char password please");
      setPending(false);
      return;
    }
    const res = await fetch("/api/session/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, password, mode }),
    });
    if (!res.ok) {
      setError("Failed");
      setPending(false);
      return;
    }
    router.push(mode === "signup" ? "/pricing?onboarding=1" : "/dashboard");
    router.refresh();
  }

  async function onGoogle() {
    setPending(true);
    const fake = `demo+${Math.random().toString(36).slice(2, 6)}@google.user`;
    await fetch("/api/session/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: fake, password: "google-oauth", mode }),
    });
    router.push(mode === "signup" ? "/pricing?onboarding=1" : "/dashboard");
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-soft">
        <h1 className="text-2xl font-bold text-slate-900">{d.title}</h1>
        <p className="mt-1 text-sm text-slate-600">{d.sub}</p>

        <Button
          type="button"
          variant="outline"
          className="mt-6 w-full"
          onClick={onGoogle}
          disabled={pending}
        >
          <GoogleIcon /> {d.google}
        </Button>

        <div className="my-6 flex items-center gap-3 text-xs text-slate-400">
          <div className="h-px flex-1 bg-slate-200" />
          {d.or}
          <div className="h-px flex-1 bg-slate-200" />
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid gap-1.5">
            <Label htmlFor="email">{d.email}</Label>
            <Input id="email" name="email" type="email" placeholder="you@company.com" required />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="password">{d.password}</Label>
            <Input id="password" name="password" type="password" minLength={6} required />
            <span className="text-xs text-slate-500">≥ 6 chars</span>
          </div>
          {error && (
            <div className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700 ring-1 ring-red-200">
              {error}
            </div>
          )}
          <Button type="submit" className="w-full" disabled={pending}>
            {d.submit}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          {mode === "signup" ? (
            <>
              {dict.signup.haveAccount}{" "}
              <Link href="/login" className="font-medium text-brand-600 hover:text-brand-700">
                {dict.signup.loginLink}
              </Link>
            </>
          ) : (
            <>
              {dict.login.noAccount}{" "}
              <Link href="/signup" className="font-medium text-brand-600 hover:text-brand-700">
                {dict.login.signupLink}
              </Link>
            </>
          )}
        </p>
      </div>

      <p className="mt-6 text-center text-xs text-slate-500">
        🔒 demo · mock auth · no real password stored
      </p>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" className="h-4 w-4">
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3C33.7 32.4 29.3 35.5 24 35.5c-6.4 0-11.5-5.1-11.5-11.5S17.6 12.5 24 12.5c2.9 0 5.6 1.1 7.7 2.9l5.7-5.7C33.6 6.3 29.1 4.5 24 4.5 13.2 4.5 4.5 13.2 4.5 24S13.2 43.5 24 43.5 43.5 34.8 43.5 24c0-1.2-.1-2.3-.3-3.5z"
      />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8c1.8-3.5 5.4-5.9 9.6-5.9 2.9 0 5.6 1.1 7.7 2.9l5.7-5.7C33.6 6.3 29.1 4.5 24 4.5c-7.5 0-14 4.3-17.7 10.2z" />
      <path fill="#4CAF50" d="M24 43.5c5.1 0 9.6-1.7 12.9-4.7l-6-5.1c-1.9 1.4-4.3 2.3-6.9 2.3-5.2 0-9.6-3.4-11.2-8L6.4 32.8C9.9 39 16.5 43.5 24 43.5z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.4 4.4-4.4 5.7l6 5.1c-.4.4 6.6-4.8 6.6-14.8 0-1.2-.1-2.3-.3-3.5z" />
    </svg>
  );
}
