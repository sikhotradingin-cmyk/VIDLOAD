# Agent Handoff — VIDLOAD.IN 20K Mission (V8.0)

Updated 2026-12-26 (IST). Branch: `main`.

## How to Run Future Daily Sessions
When the owner says any of:
- `"Execute VIDLOAD Day 1"`
- `"Continue VIDLOAD SEO"`
- `"Run today's VIDLOAD mission"`
- `"Check VIDLOAD 20K target"`

Follow the 12-step daily protocol in [DAILY-PROGRESS.md](./DAILY-PROGRESS.md):
1. Read `PROJECT-STATUS.md`, `DAILY-PROGRESS.md`, `CLICK-TARGET-TRACKER.csv`, and `PRODUCT-ERROR-TRACKER.md`.
2. Pull fresh GSC/GA4/live API data when access exists (never fabricate clicks/volumes).
3. Account for the 2–3 day GSC reporting lag before modifying stable titles/URLs.
4. Pick the highest-leverage task (live Cobalt hosting, native QA of top locales, legal placeholder completion, Search Console verification, or directory outreach drafts).
5. Implement, test (`npm.cmd run check && npm.cmd run poc && npm.cmd run test:e2e`), push, verify live Vercel, and update trackers.

## Immediate Owner Actions Pending
1. Connect real `vidload.in` domain & verify Google Search Console (keep `NEXT_PUBLIC_ALLOW_INDEXING=false` until launch approval).
2. Remove placeholder `VIDLOAD_API_ORIGIN` (if set in Vercel Dashboard) or point it only to a real live HTTPS Cobalt backend.
3. Approve Hetzner EU (`CAX11`/`CX22`, ~$4.50–$7/mo, 20 TB egress) or Oracle Always Free VM for persistent Cobalt hosting (`deploy/cobalt/`).
4. Supply 1 permitted public test URL each for Instagram Reel, Facebook Video, and Snapchat Spotlight to clear `LIVE VERIFICATION PENDING`.
5. Replace `[OWNER ... PENDING]` email placeholders in legal/contact pages before applying for advertising monetization.
