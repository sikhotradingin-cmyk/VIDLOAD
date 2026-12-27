# VIDLOAD Design System — Project Titan V10.0

- **Theme Name:** Precision Slate & Indigo (60-30-10 architecture)
- **Source of Truth:** `apps/web/app/globals.css`
- **Default Theme:** Light (`:root`), with optional `[data-theme="dark"]` variable foundation
- **Motion:** Respects `prefers-reduced-motion: reduce`

---

## 1. 60-30-10 Color Tokens & Verified WCAG Contrast Ratios

Every contrast ratio below was computed directly from relative luminance (WCAG 2.1 formula) against the exact CSS token values in `apps/web/app/globals.css`.

### Light Theme (`:root` — default)

| Proportion | Token | Hex | Verified Contrast Check |
| :--- | :--- | :--- | :--- |
| 60% Dominant | `--bg-canvas` | `#F8FAFC` | `#0F172A` ink → **17.06:1 (AAA)** |
| 60% Dominant | `--bg-surface` | `#FFFFFF` | `#0F172A` ink → **17.85:1 (AAA)** |
| 30% Secondary | `--bg-subtle` | `#F1F5F9` | Subtle fills, badges, icon hovers |
| 30% Secondary | `--ink-primary` | `#0F172A` | **17.85:1 (AAA)** on `#FFFFFF` |
| 30% Secondary | `--ink-secondary` | `#475569` | **7.58:1 (AAA)** on `#FFFFFF` |
| 30% Secondary | `--ink-muted` | `#64748B` | **4.76:1 (AA)** on `#FFFFFF`, **4.55:1 (AA)** on `#F8FAFC` |
| 30% Secondary | `--border-subtle` | `#E2E8F0` | Hairline cards, rows, dividers |
| 30% Secondary | `--border-strong` | `#CBD5E1` | Input & secondary button borders |
| 10% Accent | `--accent` | `#4F46E5` | `#FFFFFF` CTA text → **6.29:1 (AA)**; on `#FFFFFF` → **6.29:1 (AA)** |
| 10% Accent | `--accent-hover` | `#4338CA` | `#FFFFFF` CTA text → **7.90:1 (AAA)**; on `#EEF2FF` → **7.07:1 (AAA)** |
| 10% Accent | `--accent-soft` | `#EEF2FF` | Active nav/tab background, step circles, loading banner |
| Semantic | `--success` / `--success-soft` | `#047857` / `#ECFDF5` | **5.21:1 (AA)** |
| Semantic | `--warning` / `--warning-soft` | `#B45309` / `#FFFBEB` | **4.84:1 (AA)** |
| Semantic | `--error` / `--error-soft` | `#B91C1C` / `#FEF2F2` | **5.91:1 (AA)** on `#FEF2F2`, **6.47:1 (AA)** on `#FFFFFF` *(upgraded from `#DC2626`, which measured 4.41:1 on `#FEF2F2`)* |

### Dark Theme Foundation (`[data-theme="dark"]`)

Opt-in CSS custom property override; does not alter the default light theme unless `data-theme="dark"` is applied to a root element.

| Proportion | Token | Value | Verified Contrast Check |
| :--- | :--- | :--- | :--- |
| 60% Dominant | `--bg-canvas` | `#0B1120` | `#F8FAFC` ink → **18.00:1 (AAA)** |
| 60% Dominant | `--bg-surface` | `#0F172A` | `#F8FAFC` ink → **17.06:1 (AAA)** |
| 30% Secondary | `--bg-subtle` | `#1E293B` | `#94A3B8` muted → **5.71:1 (AA)** |
| 30% Secondary | `--ink-primary` | `#F8FAFC` | **17.06:1 (AAA)** on `#0F172A` |
| 30% Secondary | `--ink-secondary` | `#CBD5E1` | **12.02:1 (AAA)** on `#0F172A` |
| 30% Secondary | `--ink-muted` | `#94A3B8` | **6.96:1 (AA)** on `#0F172A` |
| 30% Secondary | `--border-subtle` / `--border-strong` | `#1E293B` / `#334155` | Elevated dark hairlines |
| 10% Accent | `--accent` / `--accent-ink` | `#818CF8` / `#0B1120` | Button → **6.31:1 (AA)**; accent text on `#0F172A` → **5.98:1 (AA)** |
| 10% Accent | `--accent-hover` / `--accent-soft` | `#A5B4FC` / `rgba(99,102,241,0.18)` | Hover button → **9.45:1 (AAA)**; on `#1E254E` blended soft → **7.37:1 (AAA)** |
| Semantic | `--success` / `--success-soft` | `#34D399` / `rgba(16,185,129,0.14)` | **7.46:1 (AAA)** on blended surface |
| Semantic | `--warning` / `--warning-soft` | `#FBBF24` / `rgba(245,158,11,0.14)` | **8.50:1 (AAA)** on blended surface |
| Semantic | `--error` / `--error-soft` | `#F87171` / `rgba(239,68,68,0.14)` | **5.70:1 (AA)** on blended surface; **6.45:1 (AA)** on `#0F172A` |

---

## 2. Spacing, Radii & Elevation

- **Container width:** `.wrap` max-width `1120px`, centered with `margin-inline: auto` and logical `padding-inline` (`24px` desktop, `16px` ≤ `640px`, `12px` ≤ `360px`).
- **Radii:** `--radius-sm: 8px` (buttons, inputs, chips), `--radius-md: 12px` (URL bar, FAQ items, previews), `--radius-lg: 16px` (main tool card, guide card), `999px` (pills, tabs, step circles).
- **Elevation:** `--shadow-tool` subtle two-layer slate shadow on light; deeper slate-black elevation on `[data-theme="dark"]`.
- **Touch targets:** Primary CTA `50px` (`48px` mobile), download/secondary buttons `44px`, compact retry/paste buttons `≥ 36px`, expiry refresh button `32px` min-height.
- **Keyboard focus:** Global `3px solid var(--accent)` outline with `2px` offset on `:focus-visible`.

---

## 3. Responsive Breakpoints (320px – 1920px)

| Breakpoint | Key Layout Behavior |
| :--- | :--- |
| `> 960px` (Desktop) | Full horizontal `.header-nav`, 2-column `.platforms-grid`, 3-column `.steps`, side-by-side `.result` preview + meta |
| `641px – 960px` (Tablet) | Collapses `.header-nav` (tabs below hero remain accessible), single-column `.platforms-grid` |
| `≤ 640px` (Mobile) | `padding-inline: 16px`, stacked `.url-bar` with full-width `.primary-cta`, single-column `.result`, stacked `.steps`, **stacked uniform `.platform-row`** |
| `≤ 360px` (Small Mobile) | `padding-inline: 12px`, hides `.brand-dot` and `.paste-text` (keeps icon accessible) |

---

## 4. Interactive Tool Recovery & Media Preview Styles (V10.0)

Added to `apps/web/app/globals.css` to support one-click recovery and portrait media rendering:
- `.error-content` — flex column container pairing error copy with action controls (`gap: 10px`).
- `.error-actions` — wrapping row of recovery actions (`gap: 8px`).
- `.retry-btn` — accessible `36px` bordered button inside error alerts (`--error-border`, `--error` text, calm surface background).
- `.result-expiry-row` — flex wrapping row pairing expiry countdown (`.result-expiry`) with a neutral **Refresh link** button (`.result-expiry-row .retry-btn` styled with `--border-strong` / `--ink-primary`, hover `--accent`).
- `.preview-video` — constrained with `max-height: min(62vh, 420px); object-fit: contain;` so portrait `9:16` Reels preview cleanly without excessive vertical scrolling.

---

## 5. V8.0 Mobile Screenshot Defects Fixed in V10.0

Grounded directly from `docs/evidence/v8/live-mobile-home.png`:

1. **Missing left/right gutter on `"TRANSPARENT STATUS"` section:**
   - *Root cause:* `.section-plain { padding: 48px 0; }` (and mobile `padding: 36px 0;`) used CSS shorthand after `.wrap`, resetting `padding-inline` to `0`.
   - *Fix:* Converted `.section-plain` and mobile `.section-band, .section-plain` to logical `padding-block`, and explicitly set `.section-plain.wrap` horizontal padding (`24px` desktop, `16px` ≤ `640px`, `12px` ≤ `360px`).
2. **Inconsistent badge wrapping on mobile `.platform-row`:**
   - *Root cause:* `.platform-row { flex-wrap: wrap; }` caused long labels (Instagram, Snapchat) to wrap badges left-aligned below while shorter labels (Facebook, YouTube) stayed right-aligned on the same line.
   - *Fix:* Under `@media (max-width: 640px)`, changed `.platform-row` to `flex-direction: column; align-items: flex-start; gap: 6px;` so all four platform rows stack uniformly.
3. **Light-theme error alert contrast:**
   - *Root cause:* Legacy `--error: #DC2626` on `--error-soft: #FEF2F2` measured `4.41:1` (slightly below WCAG AA `4.5:1`).
   - *Fix:* Darkened light `--error` to `#B91C1C`, achieving **5.91:1 (AA)** on `#FEF2F2` and **6.47:1 (AA)** on `#FFFFFF`.
