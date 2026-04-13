# Aurexon GmbH v7.2 — Next.js 14 Application

**Austrian physical commodity trading company website** — production-ready, enterprise-grade
Next.js 14 App Router application with multilingual support (DE / EN / ES).

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14.2.30 (App Router, RSC) |
| Language | TypeScript 5.7 (strict) |
| Styling | TailwindCSS 3.4 |
| i18n | next-intl 3.14 (`/de`, `/en`, `/es`) |
| Data fetching | SWR 2.2 (client), Route Handlers (server) |
| Validation | Zod 3.23 |
| Email | Resend |
| News | rss-parser (live RSS feeds) |
| Testing | Vitest |

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Copy env template and fill in your values
cp .env.example .env.local

# 3. Run development server
npm run dev
# → http://localhost:3000  (auto-redirects to /de)
```

> Without API keys the site runs fully on fallback/demo data — all pages work.

---

## Environment Variables

Copy `.env.example` to `.env.local`:

| Variable | Required | Description |
|---|---|---|
| `TWELVE_DATA_API_KEY` | Optional* | Market data — [twelvedata.com](https://twelvedata.com) |
| `METALPRICE_API_KEY` | Optional* | Precious metals spot — [metalpriceapi.com](https://metalpriceapi.com) |
| `RESEND_API_KEY` | **Recommended** | Email delivery — [resend.com](https://resend.com) |
| `CONTACT_EMAIL` | Optional | Contact form recipient (default: `office@aurexon.at`) |
| `INQUIRY_EMAIL` | Optional | VTD inquiry recipient (default: `office@aurexon.at`) |
| `NEXT_PUBLIC_APP_URL` | Optional | Canonical URL (default: `https://aurexon.at`) |

> *Without keys, fallback/demo data is shown, clearly labelled.
> Without `RESEND_API_KEY`, form submissions are logged but **not emailed**.

---

## Deployment — Vercel

1. Push repo to GitHub/GitLab
2. Import at [vercel.com/new](https://vercel.com/new) — Next.js is auto-detected
3. Add environment variables in **Settings → Environment Variables**
4. Deploy

**Post-deployment checks:**
```bash
curl https://yourdomain.vercel.app/api/health    # → {"status":"ok"}
curl https://yourdomain.vercel.app/de            # → 200 Home page
curl https://yourdomain.vercel.app/sitemap.xml   # → XML sitemap
```

## Deployment — Docker (Render / Railway / AWS)

1. Uncomment `output: 'standalone'` in `next.config.mjs`
2. Build: `docker build -t aurexon-v7 .`
3. Run: `docker run -p 3000:3000 -e RESEND_API_KEY=... aurexon-v7`
4. Or use `docker compose --env-file .env.local up --build`

---

## Scripts

```bash
npm run dev            # Development server
npm run build          # Production build
npm run start          # Production server (after build)
npm run lint           # ESLint check
npm run type-check     # TypeScript strict check
npm run format         # Prettier format
npm test               # Vitest (30 test cases)
npm run test:coverage  # With coverage report
```

---

## Architecture Notes

### Why `generateStaticParams` is required on every `[locale]` page
The `[locale]` segment is a dynamic route. When pages are not `force-dynamic`,
Next.js needs `generateStaticParams()` to know which locale values to pre-render
at build time (`de`, `en`, `es`). Without it, the build produces zero HTML pages
and **every route returns 404**.

### Why client pages use a server shell wrapper
`generateStaticParams` is a Server Component API — it cannot be exported from a
`'use client'` file. Pages like commodities, intermediation, incoterms, and contact
are interactive client components. The fix: a thin server `page.tsx` exports
`generateStaticParams` and renders the client component as its child.

### Why `force-dynamic` is scoped, not global
`force-dynamic` on the root layout forces **every** page into SSR, including
fully static legal pages (`/impressum`, `/agb`, etc.). Only `/markets` and
`/intelligence` declare it individually, letting everything else benefit from SSG.

---

## Changelog

### v7.2.0 (current)
- **Fixed**: Added `generateStaticParams` to layout and all `[locale]` pages — resolves Vercel 404
- **Fixed**: Client pages (commodities, intermediation, contact, incoterms) refactored into server shell + `*Client.tsx` — `generateStaticParams` cannot be exported from `'use client'` files
- **Fixed**: Simplified `next.config.mjs` — Vercel Zero-Config handles Next.js natively
- **Fixed**: Simplified `vercel.json` — removed forced build commands that bypassed Vercel optimisations
- **Updated**: Version bumped to 7.2.0

### v7.1.0
- Fixed: Branded production error page (was a debug red/white page)
- Fixed: `force-dynamic` scoped to `/markets` and `/intelligence` only
- Fixed: `readFileSync` replaced with static `/logo.jpg`
- Fixed: CSP `unsafe-eval` and `wss:` scoped to development only
- Fixed: Navigation/Footer locale constants deduplicated from `@/lib/i18n`
- Added: Rate limiting on `/api/contact` (5/15 min) and `/api/inquiry` (3/hr)
- Added: Resend email delivery for both form routes
- Added: Real RSS news fetching with `rss-parser`
- Added: `/api/health` endpoint
- Added: `robots.ts` → `/robots.txt`
- Added: `sitemap.ts` → `/sitemap.xml` (all 3 locales × 12 routes)
- Added: `.gitignore`, `.env.example`, `.prettierrc`
- Added: `Dockerfile`, `.dockerignore`, `docker-compose.yml`
- Added: `vercel.json`, `render.yaml`
- Added: Vitest test suite (30 test cases)
