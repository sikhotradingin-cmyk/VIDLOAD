# VIDLOAD.IN V10.0 — Live Production Audit

- **Audit Date:** `2026-12-27`
- **Auditor:** Agent 5 — Independent Product QA
- **Target Origin:** `https://vidload.in`
- **Deployed Commit:** `5adc52aee61a07ccd40b066c928ca1e9460d38c5`
- **Raw Evidence:** [live-audit-v10.json](../../evidence/v10/live-audit-v10.json)
- **Overall Mode:** Staging / pre-launch fail-closed (`productionReady: false`, `verifiedMedia: false`, `NEXT_PUBLIC_ALLOW_INDEXING=false`)

---

## 1. Live HTTP Probe Matrix

All probes executed fresh on `2026-12-27` with `redirect: "manual"` (no automatic redirect following).

| Endpoint | Method | Status | Content-Type | Location / Key Observation | Bytes | `x-robots-tag` | `x-request-id` |
| :--- | :---: | :---: | :--- | :--- | :---: | :--- | :--- |
| `http://vidload.in/` | GET | **`308`** | `text/plain` | `https://vidload.in/` | `14` | — | — |
| `https://www.vidload.in/` | GET | **`308`** | `text/plain` | `https://vidload.in/` | `15` | `noindex, nofollow` | — |
| `https://vidload.in/` | GET | **`200`** | `text/html; charset=utf-8` | Canonical `https://vidload.in/`, `og:image` `https://vidload.in/og-image.png`, `twitter:card=summary_large_image` | `61,991` | `noindex, nofollow` | — |
| `https://vidload.in/api/health/` | GET | **`200`** | `application/json; charset=utf-8` | `liveness.ok: true`, `readiness.ok: false`, `verifiedMedia: false`, `productionReady: false`, `cobalt: { configured: false, reachable: false }` | `990` | `noindex, nofollow` | `47c0b6d4-32f` |
| `https://vidload.in/api/v1/resolve/` | POST | **`422`** | `application/json; charset=utf-8` | `error.code: "INTEGRATION_BLOCKED"`, `error.requestId: "69ce96cc-f46"`, clean message | `163` | `noindex, nofollow` | `69ce96cc-f46` |
| `https://vidload.in/robots.txt` | GET | **`200`** | `text/plain; charset=utf-8` | `User-Agent: *\nDisallow: /\n\n` (staging fail-closed) | `27` | `noindex, nofollow` | — |
| `https://vidload.in/sitemap.xml` | GET | **`200`** | `application/xml` | Empty `<urlset>` (`0` URLs — staging `NEXT_PUBLIC_ALLOW_INDEXING=false`) | `110` | `noindex, nofollow` | — |
| `https://vidload.in/favicon.ico` | GET | **`200`** | `image/vnd.microsoft.icon` | Multi-size ICO | `2,779` | `noindex, nofollow` | — |
| `https://vidload.in/favicon-16x16.png` | GET | **`200`** | `image/png` | PNG `16×16` | `498` | `noindex, nofollow` | — |
| `https://vidload.in/favicon-32x32.png` | GET | **`200`** | `image/png` | PNG `32×32` | `911` | `noindex, nofollow` | — |
| `https://vidload.in/favicon-48x48.png` | GET | **`200`** | `image/png` | PNG `48×48` | `1,410` | `noindex, nofollow` | — |
| `https://vidload.in/favicon-96x96.png` | GET | **`200`** | `image/png` | PNG `96×96` | `2,705` | `noindex, nofollow` | — |
| `https://vidload.in/apple-touch-icon.png` | GET | **`200`** | `image/png` | PNG `180×180` | `3,096` | `noindex, nofollow` | — |
| `https://vidload.in/android-chrome-192x192.png` | GET | **`200`** | `image/png` | PNG `192×192` | `5,140` | `noindex, nofollow` | — |
| `https://vidload.in/android-chrome-512x512.png` | GET | **`200`** | `image/png` | PNG `512×512` | `15,859` | `noindex, nofollow` | — |
| `https://vidload.in/maskable-icon-512x512.png` | GET | **`200`** | `image/png` | PNG `512×512` | `9,016` | `noindex, nofollow` | — |
| `https://vidload.in/og-image.png` | GET | **`200`** | `image/png` | PNG `1200×630` | `87,372` | `noindex, nofollow` | — |
| `https://vidload.in/manifest.webmanifest` | GET | **`200`** | `application/manifest+json; charset=utf-8` | Valid JSON, `short_name: "VIDLOAD"`, `3` icons (`any` + `maskable`) | `584` | `noindex, nofollow` | — |
| `https://vidload.in/site.webmanifest` | GET | **`200`** | `application/manifest+json; charset=utf-8` | Valid JSON fallback, `short_name: "VIDLOAD"`, `3` icons | `747` | `noindex, nofollow` | — |
| `https://vidload.in/llms.txt` | GET | **`200`** | `text/plain; charset=utf-8` | Clean truthful boundaries; zero dev jargon | `1,343` | `noindex, nofollow` | — |
| `https://vidload.in/cobalt/` | GET | **`404`** | — | Private backend route not exposed publicly | — | — | — |
| `https://vidload.in/dev-lab/` | GET | **`200`** | `text/html; charset=utf-8` | `meta robots: noindex, nofollow` + `x-robots-tag: noindex, nofollow` (note defect `DEF-V10-003`) | — | `noindex, nofollow` | — |

### Health API Payload Summary (`/api/health/`)
- `status`: `"ok"`
- `mode`: `"vercel-nextjs-fail-closed"`
- `liveness`: `{ "ok": true, "checkedAt": "2026-12-27T01:07:40.714Z" }`
- `readiness`: `{ "ok": false, "mode": "vercel-nextjs-fail-closed" }`
- `verifiedMedia`: `false`
- `productionReady`: `false`
- `cobalt`: `{ "configured": false, "reachable": false }`
- `providers`:
  - `instagram`: `blocked` (`verified: false`)
  - `facebook`: `blocked` (`verified: false`)
  - `snapchat`: `blocked` (`verified: false`)
  - `youtube`: `unsupported` (`verified: false`)

### Security Headers Observed on `https://vidload.in/`
- `strict-transport-security`: `max-age=63072000`
- `content-security-policy`: `default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; media-src 'self' https:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'`
- `x-content-type-options`: `nosniff`
- `x-frame-options`: `DENY`
- `referrer-policy`: `no-referrer`
- `permissions-policy`: `camera=(), microphone=(), geolocation=()`
- `x-robots-tag`: `noindex, nofollow` (intentional pre-launch guard)
- API responses (`/api/health/`, `/api/v1/resolve/`) additionally send `cache-control: no-store` and `x-request-id`.

---

## 2. Trust / Info Routes & Placeholder Hygiene

| Route | Status | `OWNER PENDING` | `[OWNER` | `(DRAFT)` | `Live verification pending` | `Unexpected token` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| `/about/` | `200` | No | No | No | No | No |
| `/contact/` | `200` | No | No | No | No | No |
| `/privacy-policy/` | `200` | No | No | No | No | No |
| `/terms-of-service/` | `200` | No | No | No | No | No |
| `/copyright/` | `200` | No | No | No | No | No |
| `/disclaimer/` | `200` | No | No | No | No | No |
| `/faq/` | `200` | No | No | No | No | No |

> **Honest note:** Although raw placeholder strings are gone, real owner mailboxes (`support@`, `privacy@`, copyright agent) and legal entity/jurisdiction details are still pending owner input before public launch indexing is enabled.

---

## 3. Live Playwright Browser QA Findings

### Desktop (`1440×900`) — [live-desktop-home.png](../../evidence/v10/live-desktop-home.png)
- `<h1>`: `"Download videos in one click."`
- Platform tabs: `5` tabs, all `5` contain inline SVG icons (`IG Reels`, `IG Video`, `Facebook`, `Snapchat`, `YouTube Creator Guide`).
- Checkboxes: **`0`** (zero-checkbox UX confirmed).
- `"Live verification pending"`: **`false`**; `"V8.0 GLOBAL PLATFORM"`: **`false`**.
- `og:image`: `https://vidload.in/og-image.png`; `twitter:card`: `summary_large_image`; `canonical`: `https://vidload.in/`.
- Favicon & manifest `<link>` tags: `9` entries (`/manifest.webmanifest`, `shortcut icon` `/favicon.ico`, `icon` `/favicon.ico` `48x48`, `favicon-16/32/48/96.png`, `/icon.svg`, `/apple-touch-icon.png` `180x180`).
- Structured data: `6` `application/ld+json` blocks.
- `hreflang`: `16` alternate links (`15` locales + `x-default`).
- Internal links on `/`: **`13/13` returned HTTP `200`**.

### Desktop & Mobile IG Reel Submit Recovery
- Desktop ([live-desktop-error.png](../../evidence/v10/live-desktop-error.png)):
  - Submitted `https://www.instagram.com/reel/test_v10/` → expected HTTP `422` from `/api/v1/resolve/`.
  - Alert text: `"Unable to fetch media: This download engine is not yet enabled on the live server. Please check back soon. (Ref: fb996db4-cf5)"`.
  - Ref ID visible: **Yes** | **Try again** button visible: **Yes** | `"Unexpected token"`: **No** | URL input preserved: **Yes**.
- Mobile ([live-mobile-error.png](../../evidence/v10/live-mobile-error.png)):
  - Alert text: `"Unable to fetch media: This download engine is not yet enabled on the live server. Please check back soon. (Ref: 92b329b6-58f)"`.
  - Ref ID visible: **Yes** | **Try again** button visible: **Yes** | `"Unexpected token"`: **No** | URL input preserved: **Yes**.

### RTL Localization Checks
- **`/ar/` ([live-desktop-ar.png](../../evidence/v10/live-desktop-ar.png)):** `lang="ar"`, `dir="rtl"`, `canonical="https://vidload.in/ar/"`, `16` `hreflang` links, footer links fully localized (`عن VIDLOAD`, `اتصل بنا`, `الأسئلة الشائعة`, `الخصوصية`, `الشروط`, `حقوق النشر`, `إخلاء المسؤولية`, `دليل يوتيوب`), platform rows localized with `غير متوفر مؤقتًا`, zero `"Live verification pending"`.
- **`/ur/` ([live-desktop-ur.png](../../evidence/v10/live-desktop-ur.png)):** `lang="ur"`, `dir="rtl"`, footer links fully localized (`ہمارے بارے میں`, `رابطہ`, `عام سوالات`, `رازداری`, `شرائط`, `کاپی رائٹ`, `دستبرداری`, `YouTube گائیڈ`), platform rows localized with `عارضی طور پر دستیاب نہیں`, zero `"Live verification pending"`.

### YouTube Creator Export Guide (`/youtube-creator-download-guide/`)
- `<h1>`: `"Download Your Own YouTube Videos"`
- Input fields: **`0`** (`inputCount === 0`, no arbitrary YouTube URL downloader box).
- Official external links: `https://studio.youtube.com/` (`Open YouTube Studio`) and `https://takeout.google.com/` (`Open Google Takeout`).
- Dedicated 3 creator steps (`<h3>`): `"Open YouTube Studio"`, `"Select your upload"`, `"Download or export archive"`.
- Zero `"Live verification pending"`.

### Console Errors & Network Monitoring
- **Unexpected network errors:** **`0`**
- **Expected API responses (deliberate fail-closed IG Reel test submit):** `2` HTTP `422` responses from `https://vidload.in/api/v1/resolve/` (one desktop, one mobile).
- **Console errors:** `2` browser-generated messages matching the deliberate HTTP `422` test submits (`"Failed to load resource: the server responded with a status of 422 ()"`). Zero runtime JavaScript errors, hydration mismatches, or missing-asset `404`s.

---

## 4. What Could Not Be Verified Live
- Live Instagram, Facebook, or Snapchat media extraction, playback, audio tracks, and byte-exact downloads (`BLOCKED` — Cobalt VPS not provisioned and no owner-supplied authorized test URLs).
- Production `robots.txt` / `sitemap.xml` indexing mode (`NEXT_PUBLIC_ALLOW_INDEXING=true` intentionally deferred until live downloads and owner contact details are ready).
- External social-card crawler rendering (WhatsApp, X/Twitter, Telegram, Facebook Sharing Debugger) — only raw `<meta>` tags and `/og-image.png` (`200`, `1200×630`) were verified directly.
