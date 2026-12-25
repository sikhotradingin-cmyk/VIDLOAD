# VIDLOAD.IN V8.0 — Daily SEO Progress & Operating Protocol

**Mission:** 20,000+ cumulative organic Google Search Console clicks by `2027-01-30` (stretch objective, not a guarantee).  
**Tracker Files:**
- Master strategy: [CEO-MASTER-PLAN.md](file:///C:/Users/9823a/Desktop/Vidload/docs/seo/vidload-20k-mission/CEO-MASTER-PLAN.md)
- Daily click log: [CLICK-TARGET-TRACKER.csv](file:///C:/Users/9823a/Desktop/Vidload/docs/seo/vidload-20k-mission/CLICK-TARGET-TRACKER.csv)
- 25-country tracker: [COUNTRY-TRACKER.csv](file:///C:/Users/9823a/Desktop/Vidload/docs/seo/vidload-20k-mission/COUNTRY-TRACKER.csv)

---

## Day 0 Baseline (`2026-12-26`)

| Metric / Gate | Observed Status | Source |
| :--- | :--- | :--- |
| **Mission Day** | Day 0 of 36 (`2026-12-26` – `2027-01-30`) | `CLICK-TARGET-TRACKER.csv` |
| **Cumulative Target (Day 0)** | `0` (Phase 1: Launch & Recovery Dec 26–31) | `CEO-MASTER-PLAN.md` |
| **Actual GSC Cumulative Clicks** | `PENDING_GSC_ACCESS` (`0` confirmed clicks) | No GSC export/API connected |
| **Required Remaining Daily Pace** | `555.56` clicks/day (`20,000 / 36` days; or `666.67`/day across Jan 1–30) | Pace formula |
| **Codebase Readiness** | **V7.2 READY LOCALLY** (`106/106` routes built cleanly in `node:24-slim` Linux; `0` audit vulns; `15` languages; `1,402` mapped keywords) | `PROJECT-STATUS.md` |
| **Remote Deployment** | **BLOCKED ON OWNER** (Vercel CLI token invalid; owner must trigger clean Vercel build without cache) | `PROJECT-STATUS.md`, `AGENT-HANDOFF.md` |
| **Search Indexing State** | **BLOCKED / STAGING SAFE** (`NEXT_PUBLIC_ALLOW_INDEXING=false` -> `robots.txt` `Disallow: /`, empty `sitemap.xml`, `noindex`) | `apps/web/app/robots.ts`, `sitemap.ts` |
| **Live Social Capability** | `LIVE VERIFICATION PENDING` (owner Meta/social URL gate open; production API fails closed without `COBALT_URL`) | `PROJECT-STATUS.md`, `AGENTS.md` |
| **Trust / AdSense Readiness** | **INCOMPLETE** (`[OWNER ... PENDING]` placeholders in `/contact/`, `/privacy-policy/`, `/copyright/`; `/contact/` + `/copyright/` set `noindex`) | `apps/web/app/(en)/` |
| **V6.1 Known Tech SEO Gap** | `9` localized `/[locale]/` routes lack page-level `og:title` / `og:image` tags | `TECHNICAL-SEO-AUDIT.md` |

### Critical Blockers to Clear in Phase 1 (`2026-12-26` – `2026-12-31`)
1. Owner triggers fresh Vercel production deploy without Build Cache (`V7.2`).
2. Owner resolves live backend/capability status and populates `[OWNER ... PENDING]` emails + legal review for trust pages.
3. Owner approves flipping `NEXT_PUBLIC_ALLOW_INDEXING=true` on production, verifies `https://vidload.in` in Google Search Console & Bing Webmaster Tools, and authorizes `sitemap.xml` submission.
4. Fix V6.1 localized Open Graph metadata gap once code changes outside this mission folder are authorized.

---

## Google Search Console Reporting-Lag Rules (2–3 Day Delay)

Google Search Console Performance data has an inherent **2–3 day reporting lag** before daily click and impression totals stabilize (the most recent 24–48 hours often appear incomplete or zeroed, then revise upward over the next 48–72 hours).

To prevent false alarms and premature edits:
1. **Three-Bucket Date Classification:**
   - **Finalized (`T - 3` days and older):** Safe for `actual_gsc_clicks`, `gap`, `required_remaining_daily_pace`, and `gsc_analyze.py` decisions.
   - **Provisional Lag Window (`T - 2` to `T - 1` days):** Record in `notes` as `PROVISIONAL_LAG` if partial GSC "fresh data" is exported; **do not** treat partial lag numbers as a traffic drop or trigger page edits from them.
   - **Unconnected / Unreported:** Mark strictly as `PENDING_GSC_ACCESS`—never enter `0` unless a finalized GSC export explicitly reports `0` clicks for a verified, indexed property.
2. **Lag-Adjusted Pace Formula:**
   $$\text{Required Remaining Daily Pace} = \frac{\max\left(0,\; 20{,}000 - C_{\text{finalized}}\right)}{\text{Calendar days from } (\text{finalized\_date} + 1) \text{ through } \text{2027-01-30}}$$
   *(If `PENDING_GSC_ACCESS`, report both Day-0 baseline `20,000 / remaining_days` and `PENDING_GSC_ACCESS` status explicitly.)*

---

## Daily Operating Protocol & Supported Owner Commands

All four owner commands route through the deterministic `seo-analyst` + `AGENTS.md` workflow below. **Never fabricate metrics, never deploy/change `robots.txt`/DNS/ads without explicit owner approval, and enforce the 14-day single-change-per-page rule.**

### Command Routing Map

| Owner Command | Mode | Exact Actions Executed |
| :--- | :--- | :--- |
| **`"Execute VIDLOAD Day 1"`** | Day 1 Launch & Gate Audit | Runs Steps 1–3 below; verifies whether V7.2 deploy, `NEXT_PUBLIC_ALLOW_INDEXING=true`, `robots.txt`, `sitemap.xml`, and GSC property verification are live; drafts exact Day 1 owner checklist & V6.1 OG fix work order; logs Day 1 in `DAILY-PROGRESS.md`. |
| **`"Continue VIDLOAD SEO"`** | Standard Daily Execution | Runs full Steps 1–6: ingests newest GSC/GA4/Bing exports, checks Google update status, updates CSV trackers, executes highest-leverage approved safe optimization, appends daily log. |
| **`"Run today's VIDLOAD mission"`** | Standard Daily Execution | Alias for the full daily mission cycle (Steps 1–6) anchored to today's date in `CLICK-TARGET-TRACKER.csv`. |
| **`"Check VIDLOAD 20K target"`** | Read-Only Pace & Gap Audit | Runs Steps 1–4 **read-only** (no file/code edits unless updating ingested GSC CSV rows if requested): reports finalized clicks vs milestone target, gap, recalculated `required_remaining_daily_pace`, top/lagging countries from `COUNTRY-TRACKER.csv`, and active blockers. |

### Standard 6-Step Daily Execution Sequence

1. **Step 1 — Context & Data Intake:**
   - Read `DAILY-PROGRESS.md`, `CLICK-TARGET-TRACKER.csv`, `COUNTRY-TRACKER.csv`, and `PROJECT-STATUS.md`.
   - Read any newly exported GSC CSVs (`Queries.csv`, `Pages.csv`, `Countries.csv`, `Dates.csv`), GA4 organic landing reports, or Bing Webmaster exports. If no GSC export/API exists, record `PENDING_GSC_ACCESS` honestly.
2. **Step 2 — Algorithm Update & Freeze Check:**
   - Check Google Search Status Dashboard (`https://status.search.google.com/products/rGHU1u87FJnkP6W2GwMi/history`) and `seo/changelog.md` (if created).
   - **Freeze Rule:** If a Google core or spam update is actively rolling out (including the preannounced December 2026 core update if active), freeze retitles, rewrites, redirects, and reverts on ranking pages until rollout finishes + ~7 days.
3. **Step 3 — Tracker Reconciliation (`CLICK-TARGET-TRACKER.csv` & `COUNTRY-TRACKER.csv`):**
   - Update finalized GSC dates (`T - 3` and older) with exact observed clicks/impressions; mark `T - 2`/`T - 1` as `PROVISIONAL_LAG` if partial.
   - Update `COUNTRY-TRACKER.csv` across all 25 priority countries using verified GSC Country export numbers.
4. **Step 4 — Pace & Gap Recalculation:**
   - Compute `gap = actual_cumulative_clicks - cumulative_target_clicks` (negative = behind target) and `required_remaining_daily_pace = max(0, 20000 - C_finalized) / D_remaining`.
5. **Step 5 — Highest-Leverage Safe Action (When Authorized):**
   - Run `scripts/gsc_analyze.py` (`quickwins`, `cannibal`, `decay`) once GSC data has sufficient impressions.
   - Pick **at most 1–3 actions** scored by `Impact × Confidence / Effort`.
   - Enforce **1 meaningful change per URL per 14-day window**, record every shipped change with a checkpoint date and revert rule, and protect already-earning pages.
   - Never auto-publish, modify `robots.txt`/canonicals/sitemaps, enable ads, or send outreach without explicit owner confirmation.
6. **Step 6 — Daily Log Append:**
   - Append a dated `## Day N (YYYY-MM-DD)` entry below with: `Observed GSC State`, `Recalculated Pace`, `Actions Taken (with file/command evidence)`, `Active Blockers`, and `Next Day Priority`.

---

## Daily Log

### Day 0 (`2026-12-26`) — Mission Baseline Initialized
- **Observed GSC State:** `PENDING_GSC_ACCESS` (`0` measured clicks; `NEXT_PUBLIC_ALLOW_INDEXING=false`; remote Vercel redeploy pending).
- **Recalculated Pace:** `555.56` clicks/day across 36 days (`2026-12-26` – `2027-01-30`), or `666.67` clicks/day across active Jan 1–30 window.
- **Files Created:** `CEO-MASTER-PLAN.md`, `COUNTRY-TRACKER.csv` (25 countries), `CLICK-TARGET-TRACKER.csv` (36 daily rows), `DAILY-PROGRESS.md`.
- **Active Blockers:** Owner Vercel redeploy (no Build Cache), owner approval to flip `NEXT_PUBLIC_ALLOW_INDEXING=true` + GSC verification, owner live social URL verification (`LIVE VERIFICATION PENDING`), and trust-page `[OWNER ... PENDING]` placeholders.
- **Next Priority (`Day 1`):** Confirm owner Vercel deploy + run `"Execute VIDLOAD Day 1"` checklist.
