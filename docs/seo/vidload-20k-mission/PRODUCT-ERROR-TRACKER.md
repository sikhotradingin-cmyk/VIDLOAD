# Product Error Tracker — VIDLOAD.IN V8.0

| ID | Date | Environment | Symptom | Root Cause | Fix Status | Evidence |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `ERR-001` | 2026-12-26 | `https://vidload-amber.vercel.app` | `Unexpected token 'A', "An error o"... is not valid JSON` on Instagram Reel submit | `VIDLOAD_API_ORIGIN` rewritten `/api/:path*` to unresolvable host → Vercel Edge `502 DNS_HOSTNAME_NOT_FOUND` plain text + blind `response.json()` | **FIXED (V8.0)** — Built-in Next.js `/api/*` handlers + safe `VIDLOAD_API_ORIGIN` filter + `safeParseApiResponse()` | `tests/v8-production-api.test.ts` + live re-probe post-push |
| `ERR-002` | 2026-12-26 | Vercel Linux Build | `Module not found: Can't resolve '@vidload/shared'` | Missing explicit `"@vidload/*": "0.1.0"` deps in `apps/web/package.json` on filtered installs | **FIXED (V7.2)** | `docs/evidence/v7/linux-build-verification.txt` (`b5205ec`) |
| `ERR-003` | 2026-12-24 | `/ar/`, `/ur/` | English fallback in lower sections & inverted punctuation | `makeStrings()` inherited English for `steps`, `faq`, `statusPending`, and `err*` | **FIXED (V8.0)** | `apps/web/app/lib/i18n.ts` + `tests/v8-production-api.test.ts` |
| `ERR-004` | 2026-12-24 | `/[locale]/` | Missing `og:title` / `og:image` on 14 localized homepages & 70 localized tools | Metadata omitted `openGraph`/`twitter` in `[locale]/page.tsx` and `[toolSlug]/page.tsx` | **FIXED (V8.0)** | `apps/web/app/[locale]/{page,[toolSlug]/page}.tsx` |
| `ERR-005` | 2026-12-24 | `/youtube-creator-download-guide/` | Lower band showed generic "Paste your link" steps with no link input | `ToolLandingView` always rendered downloader steps | **FIXED (V8.0)** | Dedicated `ytStep1-3` in `tool-landing-view.tsx` |
| `ERR-006` | 2026-12-26 | Production API | Live social media downloads unverified | `COBALT_ENABLED=false` on Vercel; no persistent Cobalt VPS & no owner test URL yet | **OPEN (BLOCKED)** | Needs Hetzner/Oracle host + permitted URLs |
