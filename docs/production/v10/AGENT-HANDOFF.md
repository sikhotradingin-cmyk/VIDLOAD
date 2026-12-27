# VIDLOAD.IN — Agent Handoff & Resumption Protocol

## Resuming with `"Continue VIDLOAD"`
Every future agent session must execute these 7 steps before mutating code:
1. Read [CURRENT-STATUS.md](./CURRENT-STATUS.md).
2. Read [OWNER-PREFERENCES.md](./OWNER-PREFERENCES.md).
3. Read [EXECUTION-CHECKLIST.md](./EXECUTION-CHECKLIST.md).
4. Read this file (`AGENT-HANDOFF.md`) and [DEFECT-REGISTER.md](./DEFECT-REGISTER.md).
5. Probe live `https://vidload.in/api/health/` (do not assume prior state is unchanged).
6. Resume the highest-priority unblocked item (never restart the project or recreate completed V1–V10 work).
7. Update `EXECUTION-CHECKLIST.md`, `CURRENT-STATUS.md`, and `docs/evidence/` after every verified change.

## Priority-Ordered Backlog (Post-V10.0)
1. **Deploy persistent Cobalt backend (P0 — waiting on owner hosting decision):**
   - Recommended: **Hetzner Cloud EU `CAX11`** (`€6.49/mo`, 2 vCPU ARM64, 4 GB RAM, 40 GB NVMe, `20 TB` egress, Ubuntu 24.04 LTS) using [deploy/all-in-one/](../../../deploy/all-in-one/) to avoid Vercel Pro's `$20/mo/seat` commercial fee.
   - Verify `apps/api` loopback guard compatibility if using internal Docker DNS `http://cobalt:9000` (flagged in `deploy/all-in-one/README.md`).
   - Run container restart, reboot, certificate renewal, and rollback drills.
2. **Execute live authorized media tests (P0 — waiting on owner URLs):**
   - Test real permitted public URLs for Instagram (Reel, video, photo, carousel, Story eligibility), Facebook (video, Reel), and Snapchat (Spotlight, Story eligibility).
   - Independently verify preview playback, audio track, file integrity, MIME type, resolution, size, and latency; record in [REAL-DOWNLOAD-EVIDENCE.md](./REAL-DOWNLOAD-EVIDENCE.md) (never commit private URLs or credentials).
3. **Complete trust/legal pages (P1 — waiting on owner contact details):**
   - Populate real support, privacy, and copyright/abuse email addresses on `/contact/`, `/privacy-policy/`, `/copyright/`, `/privacy/`, and `/terms/`; re-add `/contact/` and `/copyright/` to `sitemap.ts` only after removing `noindex`.
   - Complete legal & `imputnet/cobalt` AGPL-3.0 review.
4. **Hardening & Cross-Browser / Physical QA (P2):**
   - Return `404` or protect `/dev-lab/` in production (`DEF-V10-003`).
   - Evaluate shared rate-limit store / edge WAF and `ipaddr.js` reuse (`DEF-V10-004`).
   - Test on physical Android/iOS devices, Firefox, and WebKit; run native-speaker QA on priority locales (`DEF-V10-005`).
5. **Launch Indexing Gate (only after items 1–3 pass and owner approves):**
   - Flip `NEXT_PUBLIC_ALLOW_INDEXING=true`, verify `robots.txt` / `sitemap.xml` / Lighthouse SEO `100`, and verify Google Search Console for `vidload.in`.

## Preserved Environment & Tooling Notes
- Windows PowerShell 5.1 (`npm.cmd`, `npx.cmd`, `;` chaining — never `&&` or `||`).
- Local rollback tag: `checkpoint-v10-start` → `b09adcad1c7e7ab073a2fb6e210e786f461cfe82`.
- Preserved SEO research database: `docs/seo/vidload-20k-mission/` (10,491 keywords, 64 competitors, 21 files). Do not expand SEO/backlinks/ads until core downloads are operational and owner activates future missions.
