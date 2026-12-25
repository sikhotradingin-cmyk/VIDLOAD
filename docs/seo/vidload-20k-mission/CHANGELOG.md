# V8.0 SEO & Product Changelog

## 2026-12-26 — Day 0 / V8.0 Launch Recovery
- Diagnosed live P0 production failure on `https://vidload-amber.vercel.app/api/health/` and `/api/v1/resolve/` (`502 DNS_HOSTNAME_NOT_FOUND` from `VIDLOAD_API_ORIGIN` rewrite + blind `response.json()`).
- Added built-in Next.js App Router API routes (`/api/health`, `/api/v1/resolve`, `/api/v1/stream/[id]`), placeholder-safe `resolveSafeApiOrigin()` in `apps/web/next.config.ts`, `X-Request-Id` correlation headers, and bulletproof `safeParseApiResponse()`.
- Upgraded all 15 locales in `apps/web/app/lib/i18n.ts` to eliminate English fallbacks on consumer sections, errors, and YouTube guide steps; added localized `openGraph`/`twitter` metadata on all localized pages.
- Expanded `analytics` event model to all 13 privacy-safe events (still inactive while `NEXT_PUBLIC_GA4_ID` is empty).
- Added production-ready Cobalt VPS templates under `deploy/cobalt/`.
- Executed all 5 independent Desktop SEO Agent Pack agents in parallel and built the 21-file `docs/seo/vidload-20k-mission/` daily SEO operating system.
