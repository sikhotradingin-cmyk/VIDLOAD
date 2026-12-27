# VIDLOAD.IN V10.0 — Mobile & Cross-Viewport QA

- **Test Date:** `2026-12-27`
- **Target:** `https://vidload.in` (commit `5adc52aee61a07ccd40b066c928ca1e9460d38c5`)
- **Browser Engine:** **Headless Playwright Chromium** (emulated viewports only)
- **Evidence:** [live-audit-v10.json](../../evidence/v10/live-audit-v10.json), [live-mobile-home.png](../../evidence/v10/live-mobile-home.png), [live-mobile-error.png](../../evidence/v10/live-mobile-error.png)

> **Honest limitation disclosure:** All mobile and viewport checks below were executed on **desktop Chromium viewport emulation**. **Physical iOS/Android hardware, soft keyboards, Firefox, and WebKit/Safari were NOT tested in this QA pass.**

---

## 1. Eight-Viewport Horizontal Overflow Matrix

Assertion: `document.documentElement.scrollWidth <= window.innerWidth + 1`

| Viewport Width | `scrollWidth` | `innerWidth` | Overflow Delta | Result |
| :---: | :---: | :---: | :---: | :---: |
| `320px` | `320` | `320` | `0px` | **PASS** |
| `360px` | `360` | `360` | `0px` | **PASS** |
| `390px` | `390` | `390` | `0px` | **PASS** |
| `430px` | `430` | `430` | `0px` | **PASS** |
| `768px` | `768` | `768` | `0px` | **PASS** |
| `1024px` | `1024` | `1024` | `0px` | **PASS** |
| `1440px` | `1440` | `1440` | `0px` | **PASS** |
| `1920px` | `1920` | `1920` | `0px` | **PASS** |

---

## 2. Mobile (`390×844`) Layout & Spacing Verification

### `.section-plain.wrap` Horizontal Padding
- Container `x`: `0px`, `width`: `390px`
- Computed `paddingLeft`: **`16px`**, `paddingRight`: **`16px`**
- First child bounding box `x`: **`16px`** (`>= 12px` target — **PASS**)

### `.platform-row` Stacking Check
All 4 rows stack vertically with consistent horizontal alignment and identical height:

| Row | `display` | `flexDirection` | `x` | `width` | `height` |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Instagram (Reels, Video, Photo & Carousels) | `flex` | `column` | `16px` | `358px` | `84.5px` |
| Facebook (Videos & Reels) | `flex` | `column` | `16px` | `358px` | `84.5px` |
| Snapchat (Spotlight & Public Stories) | `flex` | `column` | `16px` | `358px` | `84.5px` |
| YouTube (Creator Guide) | `flex` | `column` | `16px` | `358px` | `84.5px` |

### Visual Screenshot Inspection Findings
- **Mobile Home ([live-mobile-home.png](../../evidence/v10/live-mobile-home.png)):** Clean brand header with language selector, immediately visible downloader card, crisp 5-tab platform switcher wrapping cleanly into 2 rows, full-width `Download` CTA, legible steps, uniform stacked platform rows with honest amber `"Temporarily unavailable"` badges, expandable FAQ cards, and compact footer.
  - *Minor P3 note:* URL input placeholder text truncates beside the `Paste` button at `390px` width (standard cosmetic behavior).
- **Mobile Error Recovery ([live-mobile-error.png](../../evidence/v10/live-mobile-error.png)):** Clean red alert panel with warning icon, human-readable fail-closed message, `(Ref: 92b329b6-58f)`, clearly tappable **`Try again`** button, preserved input URL, and clear button (`×`). Zero raw JSON or `"Unexpected token"` error.

---

## 3. Not Tested on Real Hardware / Other Engines
- Physical Android Chrome / Brave (including adaptive maskable icon home-screen install & real file save dialog).
- Physical iPhone Safari (including `apple-touch-icon.png` rendering, iOS share/save flow, and mobile keyboard viewport resize).
- Real mobile `<video>` inline playback and download completion for live social media URLs (`BLOCKED` awaiting Cobalt VPS + permitted URLs).
- Mozilla Firefox (desktop & Android).
- WebKit / Safari (macOS & iOS).
