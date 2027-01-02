# VIDLOAD.IN — Authoritative Current Status (Project Titan V10.0)

- **Last Updated:** `2027-01-02` (IST)
- **Live Production URL:** `https://vidload.in`
- **Deployed Code Commit:** `cd0ce4f2aa86bd78fb30d6ddf391037caf8fdd87` (`cd0ce4f` — V11 Client-Side Media Processing merged from `feature/vidload-v11-client-processing` `98aad4e`)
- **Rollback Checkpoint Tag:** `checkpoint-v11-start` → `70d0b08cb0485ecf14b85f1170024cff976e8eaa` (previous V10.0 live state; V8 rollback tag `checkpoint-v10-start` at `b09adca` preserved)
- **Repository:** `https://github.com/sikhotradingin-cmyk/VIDLOAD` (branch `main`)
- **Release Verdict:** **CONDITIONAL — CLIENT-FIRST V11 LIVE, SOCIAL BACKEND BLOCKED** (Mode 1 Direct Source & Mode 2 On-Device Studio live with `\$0` new infrastructure and `0 B` Vercel video proxying; Instagram/Facebook/Snapchat link resolution remains `BLOCKED` pending an approved Cobalt VPS and permitted public test URLs.)

## Current Live Architecture & Health (`https://vidload.in/api/health/`)
- **Hosting:** Vercel (`apps/web` Next.js `16.5.3` App Router + built-in Node.js `/api/*` handlers)
- **API Mode:** `vercel-nextjs-fail-closed`
- **Health Flags:** `status: "ok"`, `liveness.ok: true`, `readiness.ok: false`, `verifiedMedia: false`, `productionReady: false`
- **Cobalt:** `{ configured: false, reachable: false }`
- **Indexing:** Staging fail-closed (`NEXT_PUBLIC_ALLOW_INDEXING=false`, `X-Robots-Tag: noindex, nofollow`, `robots.txt` `Disallow: /`, empty `sitemap.xml`)
- **Providers:** Instagram `blocked`, Facebook `blocked`, Snapchat `blocked`, YouTube `unsupported` (official Creator Export Guide live)

## Verified V10.0 Wins
- **Redirects & Security:** `http://vidload.in/` → `308` → `https://vidload.in/`; `https://www.vidload.in/` → `308` → `https://vidload.in/`; HSTS, CSP, `X-Frame-Options: DENY`, `nosniff`, `no-referrer`, `Permissions-Policy`; `/cobalt/` → `404`; `npm audit --json` → `0` vulnerabilities across `299` dependencies.
- **API & Resilience:** Tracking-param normalization (`utm_*`, `igsh`, `igshid`, `fbclid`, `si`, `ref`, `mibextid`), Cobalt `picker` carousel support (up to 20 items, stateless AES-256-GCM grants), 1 bounded retry on `502`/`503`/`504`, `X-Request-Id`, `safeParseApiResponse()`, one-click **Try again** & **Refresh link** buttons. Live IG Reel submit returns structured `422 INTEGRATION_BLOCKED` + Ref ID (zero `"Unexpected token"`).
- **Brand, Favicons & Social Preview:** 6 brand SVGs, 9 verified raster icons (`favicon.ico` 16/32/48, 16/32/48/96 PNG, `apple-touch-icon.png` `180×180`, `android-chrome-192/512.png`, `maskable-icon-512x512.png`), `1200×630` `og-image.png`, `manifest.webmanifest` + `site.webmanifest` — all verified live HTTP `200`.
- **Mobile, RTL & 15 Languages:** All `8/8` viewports (`320`–`1920px`) `0px` overflow; mobile `.section-plain.wrap` `paddingLeft: 16px` and uniform stacked `.platform-row` items verified live; `/ar/` & `/ur/` RTL verified live with localized footer links, platform rows, and `"Temporarily unavailable"` badge; zero forbidden placeholders or dev jargon on public routes (incl. all 7 trust/info pages and alias routes).
- **Live Lighthouse `13.9.1` (Lab):** `/` Desktop `100/100/100/66` (`LCP 275ms`, `CLS 0`, `TBT 0ms`), `/` Mobile `99/100/100/66` (`LCP 915ms`, `CLS 0`, `TBT 127ms`), `/instagram-reels-downloader/` Desktop `100/100/100/66` (`LCP 271ms`, `CLS 0`, `TBT 0ms`), Mobile `96/100/100/66` (`LCP 910ms`, `CLS 0`, `TBT 217ms`). Only failing SEO audit is `is-crawlable` (intentional staging `noindex`).
- **Automated Tests & Builds:** `npm.cmd run check` exit `0` (Biome `107` files, `tsc` root + web, `12/12` Vitest files / `185/185` tests, Next.js build `107` static pages + `manifest.webmanifest` + `3` API routes); `npm.cmd run poc` exit `0` (`16/16`); `npm.cmd run test:e2e` exit `0` (`10/10`); clean-room `node:24-slim` Linux full & filtered `@vidload/web` builds both exit `0`.

## Reconciled 140-Item Checklist Summary ([EXECUTION-CHECKLIST.md](./EXECUTION-CHECKLIST.md))
| Status | Count |
| :--- | :---: |
| `PASS` | **92** |
| `FAIL` | **0** |
| `IN PROGRESS` | **22** |
| `BLOCKED` | **20** |
| `UNSUPPORTED` | **0** |
| `NOT TESTED` | **6** |
| **TOTAL** | **140** |

*(Policy note: arbitrary YouTube downloading is `UNSUPPORTED` outside the 140 items; item `025` covers the verified official Creator Export Guide.)*

## Open Blockers (See [OWNER-ACTIONS.md](./OWNER-ACTIONS.md) & [DEFECT-REGISTER.md](./DEFECT-REGISTER.md))
1. **P0 (`DEF-V10-001`):** No persistent Cobalt VPS provisioned & no permitted public IG/FB/Snap test URLs yet.
2. **P1 (`DEF-V10-002`):** Real support/privacy/copyright emails, legal operator/jurisdiction details, and legal/AGPL-3.0 review pending.
3. **P2–P3:** Restrict/remove `/dev-lab/` HTTP `200` before public launch (`DEF-V10-003`), shared rate-limiter scaling (`DEF-V10-004`), physical iOS/Android + Firefox/WebKit + native-speaker QA (`DEF-V10-005`), minor mobile/RTL polish (`DEF-V10-006`–`008`), and intentional staging `noindex` (`DEF-V10-009`).
