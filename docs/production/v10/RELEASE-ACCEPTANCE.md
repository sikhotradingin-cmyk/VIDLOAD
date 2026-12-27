# VIDLOAD.IN V10.0 — Release Acceptance Decision

- **Review Date:** `2026-12-27`
- **Reviewer:** Agent 5 — Independent Product QA
- **Target Release:** Project Titan V10.0 (`5adc52aee61a07ccd40b066c928ca1e9460d38c5`)
- **Production URL:** `https://vidload.in`

---

## Verdict: **CONDITIONAL — NOT FULLY OPERATIONAL**

> **Plain-English decision:** VIDLOAD.IN V10.0 **passes** its frontend, branding, favicon, Open Graph, redirect, API fail-closed recovery, security hardening, dependency audit, Linux build, and 15-locale UI engineering checks on live production. However, it is **NOT accepted as a fully operational public downloader launch** because the **primary live social media download capability remains `BLOCKED` (`DEF-V10-001`)**.

---

## 1. Verified Ready Layers (Live Evidence)
- **Canonical HTTPS & Redirects:** `http://vidload.in/` → `308` → `https://vidload.in/`; `https://www.vidload.in/` → `308` → `https://vidload.in/`; HSTS, CSP, `X-Frame-Options: DENY`, `nosniff`, `no-referrer`, `Permissions-Policy`.
- **Brand, Favicon & OG Suite:** `/favicon.ico`, `favicon-16/32/48/96.png`, `/apple-touch-icon.png`, `android-chrome-192/512.png`, `/maskable-icon-512x512.png`, `/og-image.png` (`1200×630`), `/manifest.webmanifest`, `/site.webmanifest`, and `/llms.txt` all return HTTP `200` with verified dimensions/valid JSON.
- **API Liveness & Safe Error Recovery:** `/api/health/` returns `200` with accurate `liveness.ok: true`, `readiness.ok: false`, `verifiedMedia: false`. `/api/v1/resolve/` returns structured `422 INTEGRATION_BLOCKED` + `requestId`. Desktop & mobile UI display clean human-readable errors, Ref ID, **Try again** button, preserved URL, and zero `"Unexpected token"`.
- **Responsive & RTL Quality:** `8/8` viewports (`320px`–`1920px`) pass with `0px` horizontal overflow; mobile `390×844` padding (`16px`) & `.platform-row` stacking verified; `/ar/` & `/ur/` RTL layouts, footers, and platform badges visually verified live.
- **Performance & Accessibility (Lab):** Live Lighthouse `13.9.1`: Desktop `100/100/100/66*`, Mobile `99/100/100/66*` (`/`), Desktop `100/100/100/66*`, Mobile `96/100/100/66*` (`/instagram-reels-downloader/`).
- **Build, Tests & Security Audit:** `npm.cmd run check` (exit `0`, `185/185` Vitest), `npm.cmd run poc` (`16/16` fixture scenarios), `npm.cmd run test:e2e` (`10/10` Chromium), `npm.cmd audit --json` (`0` vulnerabilities / `299` deps), clean-room `node:24-slim` full & filtered builds (both exit `0`).
- **Placeholder Hygiene:** Zero `OWNER PENDING`, `[OWNER`, `(DRAFT)`, or `Live verification pending` strings on `/` and all 7 trust/info routes.
- **YouTube Boundary:** `/youtube-creator-download-guide/` has `inputCount: 0`, official Studio & Takeout links, and 3 dedicated creator steps.

---

## 2. Hard Gates Remaining Before Public Launch (`NEXT_PUBLIC_ALLOW_INDEXING=true`)

1. **Unblock Core Downloader (`DEF-V10-001` — P0):** Provision approved Cobalt VPS (`deploy/all-in-one/`), authenticate `API_AUTH_REQUIRED=1`, confirm `readiness.ok: true`, and capture **real end-to-end download evidence** (preview, audio, bytes, SHA-256, expiry) with owner-supplied permitted public test URLs for Instagram, Facebook, and Snapchat.
2. **Finalize Real Trust/Legal Details (`DEF-V10-002` — P1):** Publish real support/privacy/copyright emails, designated agent, legal entity/jurisdiction, and complete legal/AGPL-3.0 review.
3. **Complete Remaining QA (`DEF-V10-005` — P2):** Test on physical Android/iOS devices, Firefox, WebKit/Safari, run native-speaker QA on priority non-English locales, and verify external social-card crawler previews.
4. **Operational Readiness:** Gate `/dev-lab/` out of production (`DEF-V10-003`), configure external uptime monitoring (e.g., UptimeRobot/Better Stack), execute a VPS restart/rollback drill, confirm stale `VIDLOAD_API_ORIGIN` is cleared on Vercel, and then flip `NEXT_PUBLIC_ALLOW_INDEXING=true` and re-run Lighthouse SEO + sitemap checks.
5. **Reconciled Checklist Count:** See [EXECUTION-CHECKLIST.md](./EXECUTION-CHECKLIST.md) for the exact 140-item status breakdown.
