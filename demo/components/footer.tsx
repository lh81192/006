"use client";

import Link from "next/link";
import { useLocale } from "./locale-provider";

export function Footer() {
  const { dict } = useLocale();
  const { footer } = dict;
  return (
    <footer className="border-t border-slate-200 bg-slate-50">
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          <div>
            <Link href="/" className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-600 text-white font-bold">
                M
              </span>
              <span className="text-base font-semibold text-slate-900">Mondon</span>
            </Link>
            <p className="mt-3 text-sm text-slate-500">
              AI gateway · GDPR-compliant · UK-backed
            </p>
          </div>
          <div>
            <div className="text-sm font-semibold text-slate-900">{footer.product}</div>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li><Link href="/docs">{footer.links.models}</Link></li>
              <li><Link href="/pricing">{footer.links.pricing}</Link></li>
              <li><Link href="/docs">{footer.links.docs}</Link></li>
              <li><Link href="/dashboard">{footer.links.playground}</Link></li>
            </ul>
          </div>
          <div>
            <div className="text-sm font-semibold text-slate-900">{footer.company}</div>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li><Link href="/solutions">{footer.links.about}</Link></li>
              <li><Link href="/solutions">{footer.links.contact}</Link></li>
              <li><Link href="#">{footer.links.blog}</Link></li>
              <li><Link href="#">{footer.links.partners}</Link></li>
            </ul>
          </div>
          <div>
            <div className="text-sm font-semibold text-slate-900">{footer.legal}</div>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li><Link href="/compliance">{footer.links.privacy}</Link></li>
              <li><Link href="/compliance">{footer.links.terms}</Link></li>
              <li><Link href="/compliance">{footer.links.cookies}</Link></li>
              <li className="text-slate-500">{footer.links.ico}</li>
            </ul>
          </div>
        </div>
        <div className="mt-10 border-t border-slate-200 pt-6 text-xs text-slate-500">
          {footer.legalLine}
        </div>
      </div>
    </footer>
  );
}
