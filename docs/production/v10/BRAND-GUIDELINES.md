# VIDLOAD Brand Guidelines — Project Titan V10.0

- **Brand Name:** `VIDLOAD` (always uppercase `VIDLOAD`; domain lockup uses `VIDLOAD.in`)
- **Primary Domain:** `https://vidload.in`
- **Identity Theme:** Precision Slate & Indigo
- **Scope:** Canonical brand assets under `apps/web/public/brand/` and `apps/web/app/icon.svg`

---

## 1. Brand Mark Geometry

The VIDLOAD symbol is a square `1:1` rounded squircle containing a balanced **V-chevron + centered downward stroke** representing video retrieval and safe downloading.

| Property | Canonical Value (`64×64` viewBox) | Notes |
| :--- | :--- | :--- |
| ViewBox | `0 0 64 64` | Square `1:1` grid; transparent background outside squircle |
| Container Squircle | `rect(0, 0, 64, 64, rx=18)` | Corner radius ≈ `28.1%` of width |
| Squircle Fill | `#4F46E5` (Primary Indigo) | Monochrome variant uses `#0F172A` with SVG `<mask>` cutout |
| Chevron Path | `M19 21L32 46L45 21` | Centered horizontally at `x=32` |
| Downward Stroke | `M32 17V34` | Optical vertical center ≈ `31.5` (accounts for top-heavy V mass) |
| Stroke Weight | `5.2` (standard), `5.5` (`32px`), `6.2` (`16px`) | Heavier stroke at tiny favicon sizes preserves legibility |
| Stroke Caps / Joins | `round` / `round` | Smooth antialiasing across DPI scales |

### Optical Weighting for Small/Platform Icons
- **Favicons (`16–96px`) & Android standard (`192, 512px`):** Rounded squircle with transparent exterior corners.
- **Apple Touch Icon (`180×180`):** Full-bleed opaque `#4F46E5` RGB background with white emblem scaled `1.08×` (avoids iOS black corner artifacts).
- **Android Maskable Icon (`512×512`):** Full-bleed opaque `#4F46E5` RGB background with white emblem scaled `0.96×` inside the central `60%` safe zone (`x=[135, 376]`, `y=[120, 384]` within `[102, 409]`).

---

## 2. Logo Variants (`apps/web/public/brand/`)

| File | Dimensions | Surface Usage | Notes |
| :--- | :--- | :--- | :--- |
| `symbol.svg` | `64×64` | App icons, compact avatars, nav mark | Matches `apps/web/app/icon.svg` |
| `logo-full-light.svg` | `280×64` | Light surfaces (`#FFFFFF`, `#F8FAFC`) | `#0F172A` `VIDLOAD` + `#4F46E5` `.in` |
| `logo-full-dark.svg` | `280×64` | Dark surfaces (`#0F172A`, `#0B1120`) | `#FFFFFF` `VIDLOAD` + `#FFFFFF` (`opacity: 0.88`) `.in` |
| `logo-compact.svg` | `206×48` | Compact headers, footers, mobile bars | `48×48` symbol + `#0F172A` `VIDLOAD` |
| `logo-mono.svg` | `248×64` | Print, stamps, single-color contexts | Single-color `#0F172A` with transparent `<mask>` cutout |

---

## 3. Clear Space & Minimum Size

- **Clear space:** Maintain a minimum margin of **`0.25×` symbol height** around all four sides of any logo lockup or standalone symbol (`16px` around a `64px` mark).
- **Minimum standalone symbol size:** `16×16px` (digital, using `favicon-16x16.png` or `icon.svg`).
- **Minimum full lockup width:** `120px` for `logo-full-light.svg` / `logo-full-dark.svg`; `96px` for `logo-compact.svg`.

---

## 4. Brand Colors

| Role | Name | Hex | Usage |
| :--- | :--- | :--- | :--- |
| Primary Brand / Action | Indigo 600 | `#4F46E5` | Symbol squircle, primary CTAs, `.in` suffix, active accents |
| Primary Hover | Indigo 700 | `#4338CA` | Hover states, active nav/tab text on `--accent-soft` |
| Primary Ink | Slate 900 | `#0F172A` | Wordmark on light surfaces, headings, monochrome mark |
| Secondary Ink | Slate 600 | `#475569` | Body copy, subtitles, secondary descriptions |
| Canvas | Slate 50 | `#F8FAFC` | Page background, manifest `background_color` |
| Surface | Pure White | `#FFFFFF` | Cards, header, footer, mark cutout stroke |

Platform icon accents (`#E4405F` Instagram, `#1877F2` Facebook, `#FFFC00` + `#111827` Snapchat, `#FF0000` YouTube) are **strictly scoped** to third-party CC0 Simple Icons glyphs and never replace VIDLOAD's primary `#4F46E5` accent.

---

## 5. Typography & Spelling Rules

- **Font Stack:** `system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif` (zero render-blocking web-font downloads).
- **Wordmark Styling:** `font-weight: 800`, `letter-spacing: -0.03em` to `-0.035em`.
- **Suffix `.in`:** `font-weight: 700`, scaled `~74%` of wordmark font size.
- **Spelling Rules:**
  - Always spell the brand name **`VIDLOAD`** in uppercase in prose, headings, metadata, and structured data.
  - Use **`vidload.in`** (lowercase) for URLs/domain pills or **`VIDLOAD.in`** strictly in the brand lockup.
  - Never write `VidLoad`, `Vidload`, or `vid-load` in user-facing copy.
- **Do Not:** Distort aspect ratio, apply drop shadows/gradients to the symbol path, place the light wordmark on low-contrast tinted backgrounds, or fabricate ratings/badges in social share graphics.
