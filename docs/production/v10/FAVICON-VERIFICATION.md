# Favicon, Brand & Social Asset Verification — Project Titan V10.0

All raster assets were rendered via **Playwright Chromium** (`deviceScaleFactor: 1`) for razor-sharp SVG antialiasing, opaque icon modes were enforced and `favicon.ico` was packed via **Python Pillow `13.0.0`**, and every output was programmatically verified (dimensions, pixel mode, corner opacity/color, maskable safe zone, and embedded ICO frames).

---

## 1. Verified Raster Assets (`apps/web/public/`)

| Filename | Pixel Size | Mode | Byte Size | MIME Type | Corners `[0,0]` | Purpose / HTML & Manifest Reference |
| :--- | :---: | :---: | :---: | :--- | :--- | :--- |
| `favicon.ico` | `16, 32, 48` (multi-size) | `ICO` | `2,779` B | `image/x-icon` | Embedded RGBA frames | Legacy browser favicon & shortcut (`icons.icon`, `icons.shortcut`) |
| `favicon-16x16.png` | `16×16` | `RGBA` | `498` B | `image/png` | `(0, 0, 0, 0)` transparent | Standard tab favicon (`icons.icon`) |
| `favicon-32x32.png` | `32×32` | `RGBA` | `911` B | `image/png` | `(0, 0, 0, 0)` transparent | High-DPI tab / bookmark favicon (`icons.icon`) |
| `favicon-48x48.png` | `48×48` | `RGBA` | `1,410` B | `image/png` | `(0, 0, 0, 0)` transparent | Google Search / Windows taskbar (`icons.icon`) |
| `favicon-96x96.png` | `96×96` | `RGBA` | `2,705` B | `image/png` | `(0, 0, 0, 0)` transparent | High-DPI desktop / pinned tabs (`icons.icon`) |
| `apple-touch-icon.png` | `180×180` | `RGB` | `3,096` B | `image/png` | `(79, 70, 229)` opaque `#4F46E5` | iOS home screen icon; opaque avoids black corners (`icons.apple`) |
| `android-chrome-192x192.png` | `192×192` | `RGBA` | `5,140` B | `image/png` | `(0, 0, 0, 0)` transparent | Android / PWA manifest icon (`purpose: "any"`) |
| `android-chrome-512x512.png` | `512×512` | `RGBA` | `15,859` B | `image/png` | `(0, 0, 0, 0)` transparent | PWA splash icon (`purpose: "any"`) & Schema.org `Organization.logo` |
| `maskable-icon-512x512.png` | `512×512` | `RGB` | `9,016` B | `image/png` | `(79, 70, 229)` opaque `#4F46E5` | Android adaptive maskable icon (`purpose: "maskable"`) |
| `og-image.png` | `1200×630` | `RGB` | `87,372` B | `image/png` | `(242, 244, 247)` canvas | Open Graph (`og:image`) & Twitter (`summary_large_image`) card |

---

## 2. Verified Vector Brand Assets

| File Path | ViewBox | Byte Size | MIME Type | Purpose |
| :--- | :---: | :---: | :--- | :--- |
| `apps/web/app/icon.svg` | `0 0 64 64` | `341` B | `image/svg+xml` | Modern vector favicon (`icons.icon`) |
| `apps/web/public/brand/symbol.svg` | `0 0 64 64` | `348` B | `image/svg+xml` | Standalone squircle symbol |
| `apps/web/public/brand/logo-full-light.svg` | `0 0 280 64` | `632` B | `image/svg+xml` | Full `VIDLOAD.in` lockup (light surfaces) |
| `apps/web/public/brand/logo-full-dark.svg` | `0 0 280 64` | `647` B | `image/svg+xml` | Full `VIDLOAD.in` lockup (dark surfaces) |
| `apps/web/public/brand/logo-compact.svg` | `0 0 206 48` | `581` B | `image/svg+xml` | Compact `VIDLOAD` horizontal lockup |
| `apps/web/public/brand/logo-mono.svg` | `0 0 248 64` | `727` B | `image/svg+xml` | Single-color `#0F172A` mark with `<mask>` cutout |

---

## 3. Web App Manifest & Metadata Wiring

| File | Role |
| :--- | :--- |
| `apps/web/app/manifest.ts` | Next.js `MetadataRoute.Manifest` served at `/manifest.webmanifest` |
| `apps/web/public/site.webmanifest` | Static JSON manifest fallback (`short_name: "VIDLOAD"`, 3 icons verified) |
| `apps/web/app/(en)/layout.tsx` | Full `icons`, `manifest`, `openGraph.images` (`1200×630`), `twitter.card: 'summary_large_image'` |
| `apps/web/app/[locale]/layout.tsx` | Full `icons` and `manifest` for all localized routes |
| `apps/web/app/[locale]/page.tsx` | Upgraded `openGraph.images` (`1200×630`) and `twitter.card: 'summary_large_image'` |
| `apps/web/app/[locale]/[toolSlug]/page.tsx` | Upgraded `openGraph.images` (`1200×630`) and `twitter.card: 'summary_large_image'` |
| `apps/web/app/(en)/instagram-reels-downloader/page.tsx` | Explicit `openGraph` + `twitter` (`1200×630`) |
| `apps/web/app/(en)/instagram-video-downloader/page.tsx` | Explicit `openGraph` + `twitter` (`1200×630`) |
| `apps/web/app/(en)/facebook-video-downloader/page.tsx` | Explicit `openGraph` + `twitter` (`1200×630`) |
| `apps/web/app/(en)/snapchat-video-downloader/page.tsx` | Explicit `openGraph` + `twitter` (`1200×630`) |
| `apps/web/app/(en)/youtube-creator-download-guide/page.tsx` | Explicit `openGraph` + `twitter` (`1200×630`) |
| `apps/web/app/components/json-ld.tsx` | `organizationSchema.logo` updated to `${siteUrl}/android-chrome-512x512.png` |

---

## 4. Maskable Safe-Zone & ICO Frame Verification

- **Pillow Version:** `13.0.0`
- **Playwright Chromium:** verified installed (`chromium-1248`, `chromium-1260`)
- **Maskable safe-zone check (`maskable-icon-512x512.png`):**
  - Non-`#4F46E5` emblem bounding box: **`x=[135, 376], y=[120, 384]`**
  - Central `60%` safe zone bounds: **`[102, 409]`** — **PASS** (ample margin inside even aggressive adaptive masks)
- **Multi-resolution ICO check (`favicon.ico`):**
  - Embedded sizes: **`[(16, 16), (32, 32), (48, 48)]`**, built from individually rendered `16×16`, `32×32`, and `48×48` RGBA frames via `append_images` — **PASS**
- **OG Image visual check (`og-image.png`):**
  - Verified exact `(1200, 630)` RGB output and visually inspected rendered image for typography, alignment, CC0 platform icon fidelity, and absence of internal labels or fake metrics.
- **Static manifest check (`site.webmanifest`):**
  - Valid JSON parsed cleanly (`short_name: "VIDLOAD"`, `3` icons).

> **Note:** Live deployment serving checks (HTTP `200`, `Content-Type` headers, and external social-card crawler previews) are outside this local asset generation scope and must be re-verified after deployment.
