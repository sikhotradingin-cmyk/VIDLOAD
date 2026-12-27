# VIDLOAD.IN V10.0 — Defect Register

- **Updated:** `2026-12-27` (Agent 5 — Independent Product QA)
- **Live Commit Verified:** `5adc52aee61a07ccd40b066c928ca1e9460d38c5`
- **Severity Key:** **P0** launch blocker · **P1** high · **P2** medium · **P3** minor / polish

---

## 1. Prior V8.0 Defects — Reconciled Status in V10.0

| Legacy ID | Original Symptom | V10.0 Status | Fresh Verification Evidence |
| :--- | :--- | :---: | :--- |
| `ERR-001` | `Unexpected token 'A', "An error o"...` raw JSON parse crash on IG Reel submit | **FIXED & LIVE-VERIFIED** | Built-in `/api/*` + safe parser; live desktop & mobile IG Reel submits return clean human-readable `422` + Ref ID + **Try again** button ([live-audit-v10.json](../../evidence/v10/live-audit-v10.json)) |
| `ERR-002` | Vercel Linux build failed resolving `@vidload/shared` | **FIXED & VERIFIED** | Clean-room `node:24-slim` full + filtered `npm ci` builds both exit `0` ([linux-build-v10.txt](../../evidence/v10/linux-build-v10.txt)) |
| `ERR-003` | `/ar/` & `/ur/` English fallback in lower sections, platform rows, and footer links | **FIXED & LIVE-VERIFIED** | `/ar/` & `/ur/` live checks confirm `dir="rtl"`, localized footer links, localized platform rows, localized `غير متوفر مؤقتًا` / `عارضی طور پر دستیاب نہیں` ([live-desktop-ar.png](../../evidence/v10/live-desktop-ar.png), [live-desktop-ur.png](../../evidence/v10/live-desktop-ur.png)) |
| `ERR-004` | Missing `og:title` / `og:image` on localized routes & missing PNG OG card | **FIXED & LIVE-VERIFIED** | `/og-image.png` (`200`, `1200×630`), `og:image` & `twitter:card=summary_large_image` live on `/`, `/ar/`, `/ur/` |
| `ERR-005` | `/youtube-creator-download-guide/` showed generic downloader steps without input | **FIXED & LIVE-VERIFIED** | `inputCount: 0`, Studio + Google Takeout links, dedicated 3 steps (`Open YouTube Studio`, `Select your upload`, `Download or export archive`) |
| `ERR-006` | Live social media downloads unverified (`COBALT_ENABLED=false`) | **OPEN (`BLOCKED` — P0)** | Retained below as `DEF-V10-001` |

---

## 2. Open Defects & Blockers (V10.0)

| ID | Sev | Area | Description | Current Mitigation / Evidence | Owner / Action Required |
| :--- | :---: | :--- | :--- | :--- | :--- |
| **`DEF-V10-001`** | **P0** | Core Product / Infra | Live Instagram, Facebook, and Snapchat downloads are **not operational** (`readiness.ok: false`, `verifiedMedia: false`, `cobalt: { configured: false, reachable: false }`). | Fail-closed `422 INTEGRATION_BLOCKED` + honest `"Temporarily unavailable"` consumer badges. | Owner provisions VPS (`deploy/all-in-one/` Hetzner CAX11 or Oracle) + supplies permitted public test URLs. |
| **`DEF-V10-002`** | **P1** | Trust / Legal Launch | Contact, Privacy Policy, Terms of Service, and Copyright pages contain clean pre-launch wording (zero raw `[OWNER]`/`(DRAFT)` markers) but lack real monitored mailboxes, designated agent, jurisdiction, and formal legal/AGPL-3.0 sign-off. | Pages return HTTP `200`, zero forbidden placeholder tokens; indexing remains `noindex`. | Owner supplies real emails, legal entity/jurisdiction, and completes legal review prior to launch indexing. |
| **`DEF-V10-003`** | **P2** | Technical Hygiene | `/dev-lab/` is excluded from `sitemap.xml` and marked `noindex, nofollow` (both `<meta>` and `X-Robots-Tag`), **but still returns HTTP `200` publicly** at `https://vidload.in/dev-lab/`. | Non-indexable; no secrets exposed. | Consider gating `/dev-lab/` to `process.env.NODE_ENV !== 'production'` (`404` in production) before public launch. |
| **`DEF-V10-004`** | **P2** | Scalability / Security | In-memory rate-limit `Map` (`1024` buckets) resets on cold starts and is not shared across concurrent serverless instances; `isPublicIp()` can optionally adopt `ipaddr.js` for additional reserved IP ranges. | Per-instance rate limit `30 req/60s` active; documented in `SECURITY-REPORT.md`. | Add edge/WAF rate limiting or Redis store when scaling traffic; keep Cobalt behind private network/auth. |
| **`DEF-V10-005`** | **P2** | QA Coverage Gap | Cross-browser (Firefox, WebKit/Safari), physical iOS/Android hardware, native-speaker QA across 14 non-English locales (`AI_DRAFT_PENDING_NATIVE_QA`), and external social-card crawler previews (WhatsApp/X/FB) are not yet executed. | Chromium desktop/mobile/RTL + automated Vitest i18n checks passed. | Run real-device + Firefox/WebKit + native-speaker QA prior to full public launch. |
| **`DEF-V10-006`** | **P3** | Performance | `/instagram-reels-downloader/` mobile Lighthouse TBT measured `217ms` (`17ms` above `200ms` ideal lab threshold); overall mobile Performance score is still `96`. | LCP `910ms`, CLS `0`, desktop TBT `0ms`. | Profile hydration JS on tool landing pages during future optimization pass. |
| **`DEF-V10-007`** | **P3** | UI Polish (Desktop & RTL) | In the footer on desktop (`1440×900` EN, AR, UR), `"No ads, trackers, or fake download buttons"` (and localized equivalents) wraps onto a second line below the nav links instead of aligning neatly. | Cosmetic only; zero overflow. | Tighten footer flex spacing / gap or put tagline on its own centered/aligned bottom row. |
| **`DEF-V10-008`** | **P3** | UI Polish (i18n / Mobile) | In `/ar/` hero pill tabs, brand `"YouTube"` renders in Latin while the platform table below uses `"يوتيوب"`; on `390px` mobile the URL input placeholder truncates next to the `Paste` button. | Cosmetic only; clearly legible. | Optional localization consistency tweak for AR tab + shorter mobile placeholder string. |
| **`DEF-V10-009`** | **P3** | Environment Hygiene | Staging indexing guard keeps Lighthouse SEO at `66` (`is-crawlable` failure), `robots.txt` = `Disallow: /`, and `sitemap.xml` = empty `<urlset>`. | **Intentional** while `DEF-V10-001` & `DEF-V10-002` remain open. | Flip `NEXT_PUBLIC_ALLOW_INDEXING=true` only after live downloads and owner legal/contact gates pass; re-run Lighthouse SEO. |
