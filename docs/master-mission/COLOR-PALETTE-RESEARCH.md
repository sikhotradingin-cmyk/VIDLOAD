# VIDLOAD.IN — V6.0 Color Palette Research & 60-30-10 Design Specification

- **Date:** 2026-12-24
- **Scope:** International consumer media utility website (`https://vidload.in`)
- **Design Principle:** 60-30-10 (60% Dominant canvas/surfaces, 30% Secondary structure/typography/borders, 10% High-contrast primary accent/CTA)
- **Tools & Free Public References Used:**
  - Huemint (`https://huemint.com/`) & Adobe Color SaaS Light UI patterns
  - Coolors (`https://coolors.co/`)
  - Colorsinspo (`https://colorsinspo.com/`)
  - Color Hunt (`https://colorhunt.co/`)
  - Happy Hues (`https://www.happyhues.co/`)
  - Pikka / WCAG relative luminance formula verification (`https://pikka.app/`)
- **Cost:** \$0 (zero paid design subscriptions purchased)

---

## 1. Five Researched Candidate Palettes

### Candidate A — Precision Slate & Indigo *(SELECTED)*
- **Source Reference:** Huemint / Adobe Color modern SaaS Light UI pattern
- **60% Dominant:** `#F8FAFC` (Off-White Canvas), `#FFFFFF` (Pure White Surface)
- **30% Secondary:** `#F1F5F9` (Subtle Surface), `#0F172A` (Primary Ink), `#475569` (Secondary Ink), `#64748B` (Muted Ink), `#E2E8F0` (Subtle Border), `#CBD5E1` (Strong Border)
- **10% Accent:** `#4F46E5` (Primary Indigo CTA), `#4338CA` (Hover Indigo), `#EEF2FF` (Soft Tint)
- **Semantic States:**
  - Success: `#047857` (text) / `#ECFDF5` (soft fill) — icon accent `#059669`
  - Warning: `#B45309` (text) / `#FFFBEB` (soft fill)
  - Error: `#DC2626` (text) / `#FEF2F2` (soft fill)
- **WCAG Contrast Verification:**
  - `#0F172A` on `#FFFFFF`: **17.9:1** (AAA)
  - `#0F172A` on `#F8FAFC`: **17.1:1** (AAA)
  - `#475569` on `#FFFFFF`: **7.58:1** (AAA)
  - `#64748B` on `#FFFFFF`: **4.76:1** (AA)
  - `#FFFFFF` on `#4F46E5` (Primary CTA): **6.29:1** (AA)
  - `#FFFFFF` on `#4338CA` (Hover CTA): **7.94:1** (AAA)
  - `#DC2626` on `#FFFFFF` (Error): **4.83:1** (AA)
  - `#047857` on `#ECFDF5` (Success): **5.25:1** (AA)
- **Evaluation:** Neutral cool canvas keeps Instagram (`#E4405F`), Facebook (`#1877F2`), Snapchat (`#FFFC00` framed in `#111827`), and YouTube (`#FF0000`) brand icons visually distinct without clashing with the `#4F46E5` primary Download CTA. High trust, clean mobile clarity, ideal spacing for future non-intrusive ad slots.

### Candidate B — Harbor Navy, Teal & Vibrant Orange *(REJECTED)*
- **Source Reference:** Coolors / Colorsinspo 60-30-10 web app palette
- **60% Dominant:** `#FFFFFF`, `#F8F9FA`
- **30% Secondary:** `#0E3047` (Navy), `#249EA0` (Teal)
- **10% Accent:** `#F97300` (Vibrant Orange CTA)
- **WCAG Issue:** `#FFFFFF` text on `#F97300` yields **~2.76:1** — fails WCAG AA (4.5:1) for normal button text. Orange also competes visually with Instagram pink-red and YouTube red icons.

### Candidate C — Warm Ivory, Deep Blue & Emerald *(RUNNER-UP #1)*
- **Source Reference:** Coolors / Color Hunt minimal utility palette
- **60% Dominant:** `#F7F4EA` (Warm Ivory), `#FFFFFF`
- **30% Secondary:** `#1B2A41` (Deep Blue), `#2C3238` (Charcoal)
- **10% Accent:** `#0F6954` (Emerald CTA)
- **WCAG Contrast:** `#FFFFFF` on `#0F6954` is **6.55:1** (AA); `#2C3238` on `#F7F4EA` is **11.5:1** (AAA).
- **Evaluation:** Strong editorial feel and good accessibility, but warm ivory + deep green feels very similar to V5.0's sage theme rather than a crisp, modern global software utility.

### Candidate D — Editorial Plum & Coral *(REJECTED)*
- **Source Reference:** Happy Hues default light landing page palette
- **60% Dominant:** `#FFFFFF`, `#F4EFFC`
- **30% Secondary:** `#1F1235`, `#67568C`
- **10% Accent:** `#FF6E6C` (Coral CTA with `#1F1235` dark text), `#FBDD74` (Highlight)
- **Evaluation:** Coral CTA clashes visually with Instagram (`#E4405F`) and YouTube (`#FF0000`); tinted `#F4EFFC` canvas lowers neutrality for multi-platform brand icons and future ads.

### Candidate E — Clean Slate & Royal Blue *(RUNNER-UP #2)*
- **Source Reference:** Coolors SaaS neutral blue utility palette
- **60% Dominant:** `#F8FAFC`, `#FFFFFF`
- **30% Secondary:** `#1E293B`, `#64748B`, `#E2E8F0`
- **10% Accent:** `#2563EB` (Royal Blue CTA)
- **WCAG Contrast:** `#FFFFFF` on `#2563EB` is **5.17:1** (AA).
- **Evaluation:** Clean and trustworthy, but royal blue slightly overlaps visually with Facebook's `#1877F2` brand icon, reducing brand differentiation compared to Indigo (`#4F46E5`).

---

## 2. Final Evaluation Matrix

| Criterion | A: Slate & Indigo | B: Navy & Orange | C: Ivory & Emerald | D: Plum & Coral | E: Slate & Blue |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Professional utility feel | Excellent | Good | Good | Fair | Excellent |
| Brand recognition | High | High | Medium | Medium | Medium |
| WCAG AA button contrast | **PASS (6.29:1)** | **FAIL (2.76:1)** | PASS (6.55:1) | PASS (dark ink) | PASS (5.17:1) |
| Primary ink readability | **AAA (17.9:1)** | AAA | AAA | AAA | AAA |
| Icon harmony (IG/FB/Snap/YT) | **Best** | Low (clashes IG/YT) | Good | Low (clashes IG/YT) | Good (near FB) |
| Future ad compatibility | **Best** | Good | Good | Low | Best |
| Mobile sunlight clarity | **Excellent** | Good | Good | Good | Excellent |
| **Verdict** | **SELECTED** | Rejected | Runner-up #1 | Rejected | Runner-up #2 |

---

## 3. Visual Previews of Top 3 Candidates

Side-by-side visual mockup generated via headless Chromium and saved to:
`docs/evidence/v6/palette-previews-top3.png`

---

## 4. Platform Icon Brand Accents (Scoped to Icons & Active Platform Tabs Only)

| Platform | Icon Hex | Notes |
| :--- | :--- | :--- |
| Instagram | `#E4405F` | Used strictly inside icon glyph / subtle active state border |
| Facebook | `#1877F2` | Used strictly inside icon glyph / subtle active state border |
| Snapchat | `#FFFC00` fill / `#111827` outline | Dark stroke/border ensures strong visibility on `#FFFFFF` surfaces |
| YouTube | `#FF0000` | Used strictly with `Creator Guide` label (no fake downloader claim) |
