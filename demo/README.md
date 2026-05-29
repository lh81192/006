# Mondon — local demo

This folder contains a runnable **Next.js 14** demo of the Mondon front-end platform described in
[`../Mondon_开发文档_v1.0.md`](../Mondon_开发文档_v1.0.md) and the source PRD (`Mondon_前端平台PRD_v1.0.pdf`).

It is **not production code** — it exists to validate the page flows, IA, copy, i18n and the
contract between the front-end and the BFF layer that will eventually sit in front of
[QuantumNous/new-api](https://github.com/QuantumNous/new-api).

---

## Quick start

```bash
cd demo
npm install          # only required the first time
npm run dev          # http://localhost:4000
```

Production-style verification:

```bash
npm run build && npm run start
```

Requires Node ≥ 18.18 (matches Next 14 minimum).

---

## What is mocked

Everything that would normally hit a third-party service is faked, so the demo runs without any
keys or external setup:

| Real production stack          | Demo replacement                                                        |
| ------------------------------ | ----------------------------------------------------------------------- |
| Clerk + email/password / OAuth | Cookie-based mock session (`mondon_session=base64(email)`) — see `lib/session.ts` |
| Postgres (BFF) + new-api MySQL | In-memory `Map` keyed by email — `lib/mock-db.ts` (data resets on dev server restart) |
| Stripe Checkout + Webhooks     | Form POST → `/api/billing/checkout` → 302 to `/dashboard?checkout=success` |
| new-api `/v1/*` relay          | Static model list in `lib/models.ts`; usage numbers are pseudo-random per email |
| ICO data residency, GDPR audit | Static copy on `/compliance`                                            |

All mock API routes are commented with the real new-api / Clerk / Stripe endpoint they map to, so
swapping them out later is a search-and-replace.

---

## Page map

| Route                  | PRD §   | Notes                                                            |
| ---------------------- | ------- | ---------------------------------------------------------------- |
| `/`                    | §5.1    | Landing — hero, feature grid, model showcase, **live ROI calculator**, industry cards, compliance trust strip |
| `/pricing`             | §5.2    | Plans with monthly/yearly toggle, feature matrix, FAQ            |
| `/signup`, `/login`    | §5.3    | Mock OAuth + email/password flows                                |
| `/dashboard`           | §5.4    | Welcome banner, 4 stat cards, usage progress bar, quickstart, recent calls |
| `/dashboard/keys`      | §5.5    | Create → reveal-once dialog → revoke confirmation                |
| `/dashboard/billing`   | §5.7    | Plan summary, monthly usage by model, invoice history            |
| `/docs`                | §5.6    | Quickstart code tabs (Python / Node / cURL), model list, API reference |
| `/solutions`           | §5.9    | Enterprise lead form + process timeline                          |
| `/compliance`          | §5.8    | GDPR / ICO / data residency one-pager                            |

All pages are bilingual (`en` / `zh`) via a cookie-driven `LocaleProvider`. Switch via the toggle
in the header.

---

## Where real integrations slot in

The boundary between "would be real" and "is mocked" lives in two places:

1. **`app/api/*`** — replace each `route.ts` body with the corresponding new-api / Stripe / BFF call.
   - `app/api/keys/route.ts` → new-api `POST /api/token/`
   - `app/api/keys/[id]/route.ts` → new-api `DELETE /api/token/:id`
   - `app/api/billing/checkout/route.ts` → Stripe `checkout.sessions.create`
   - `app/api/leads/route.ts` → BFF Postgres `leads` table + Slack/HubSpot notification
2. **`lib/mock-db.ts`** — drop in real Prisma / Drizzle queries against the BFF Postgres schema
   documented in `Mondon_开发文档_v1.0.md` §6.3.

Auth is the third moving piece: replace `lib/session.ts` and `components/header.tsx`'s cookie
sniffing with Clerk's `auth()` / `useUser()` helpers.

---

## Tech stack

- Next.js 14.2 App Router + TypeScript 5.6
- Tailwind 3.4 (brand `#2563EB`, accent `#F97316`)
- `class-variance-authority` + `clsx` + `tailwind-merge` for component variants
- `lucide-react` icons
- shadcn-style inline UI primitives in `components/ui/` (Button / Card / Badge / Dialog / Input / Tabs)
- No database, no auth provider, no external API — runs offline

---

## File layout

```
demo/
├── app/                  # Next.js App Router pages + /api routes
│   ├── api/              # Mock BFF endpoints (commented with real targets)
│   ├── dashboard/        # Authed area (protected by middleware.ts)
│   ├── docs/             # Code-tabbed quickstart
│   ├── pricing/, signup/, login/, solutions/, compliance/
│   └── layout.tsx, page.tsx, globals.css
├── components/
│   ├── ui/               # Inline shadcn-style primitives
│   ├── marketing/        # Landing-page sections
│   ├── header.tsx, footer.tsx, locale-provider.tsx, locale-switcher.tsx, auth-form.tsx
├── lib/
│   ├── dictionaries/     # en.ts + zh.ts (full bilingual copy)
│   ├── i18n.ts, models.ts, mock-db.ts, session.ts, utils.ts
├── middleware.ts         # Gates /dashboard/* on session cookie
├── tailwind.config.ts, postcss.config.js, tsconfig.json, next.config.mjs
└── package.json
```

---

## Known shortcuts (intentional)

- Sessions persist as a plaintext base64 email in a cookie — fine for a demo, **never ship this**.
- The mock DB lives in process memory; restarting `npm run dev` wipes keys and plan changes.
- Stripe redirects bypass real checkout; the "Business" / "Enterprise" buttons route to
  `/solutions` instead of pretending to charge.
- "Manage billing in Stripe" links are stubbed (`href="#"`).
- Invoice PDFs do not exist — clicking Download is a no-op.

These are documented inline in each file with a `// 真实集成对应:` comment so the production
swap-in is unambiguous.
