# UI / UX report — VIDLOAD.IN V3.0 Local MVP

Updated 2026-12-19 UTC.

## 1. Original VIDLOAD design system

- **Palette:** Deep botanical ink (`#153e39`), muted sage (`#51635d`), off-white paper (`#fbfcf8`), lime accent (`#d8f197`), subtle hairline borders (`#dde5d9`).
- **Original brand mark:** Inline SVG logo (`BrandMark` in `apps/web/app/components/site-chrome.tsx`).
- **No competitor assets cloned:** Distinct layout, typography, copy, and iconography.
- **No ads, fake counters, fake testimonials, or deceptive download buttons.**

## 2. Core user flow implemented

`PASTE LINK → CHECK MEDIA → PREVIEW → DOWNLOAD`

- Live platform & media type hint (`Instagram · Reel`, `Facebook · Video`, `Snapchat · Spotlight`, `YouTube · Short`, `Original test media · Sample`).
- Live non-blocking Cobalt status pill (`Cobalt 11.7.1 online` when reachable).
- Preferred quality (`Original / Best`, `1080p`, `720p`, `480p`, `360p`) and mode (`Video + Audio`, `Audio only`) selectors with clear notice that only genuinely available formats are returned.
- Clipboard **Paste** button with keyboard fallback message; **Clear URL** button; Enter key submit; duplicate-submission guard (`disabled={busy}`).
- URL preserved on error for immediate retry; **Check another link** action after success.
- **Real Media Preview Engine:** native HTML5 `<video controls playsInline preload="metadata">` (no autoplay with sound), `<audio controls>`, `<img>`, multi-item carousel picker chips, and truthful notice for unsupported browser preview formats.
- Accessible FAQ accordions (`<details>`) and clean footer linking to `/about/`, `/contact/`, `/privacy/`, `/terms/`, `/copyright/`, and `/youtube-creator-download-guide/`.

## 3. Accessibility & mobile quality

- Lighthouse 13.9.0 Mobile Accessibility score: **`100 / 100`**.
- Semantic `<fieldset>` controls verified clean by Biome lint (`66` files, `0` errors).
- `desktop-chromium` and `mobile-chromium` (Pixel 7) Playwright E2E checks: **8/8 passed** with zero horizontal overflow.
- Fresh screenshots captured at `docs/evidence/desktop-chromium.png` and `docs/evidence/mobile-chromium.png`.
