# Vercel Deployment Guide — VIDLOAD.IN V7.2 (Linux Build Fix Verified)

Updated 2026-12-26 (IST). Matches the actual verified repository at `https://github.com/sikhotradingin-cmyk/VIDLOAD` (branch `main`).

> **V7.2 Build Fix Note:** Previously, `apps/web/package.json` omitted `"@vidload/shared": "0.1.0"`, causing filtered Vercel/npm workspace installs (`npm ci --workspace=@vidload/web`) to skip linking `node_modules/@vidload/shared` and fail Next.js 16 Turbopack builds with `Module not found: Can't resolve '@vidload/shared'`. All 5 workspace `package.json` files now declare explicit internal dependencies and proper `main`/`types`/`exports`, `package-lock.json` is synced, and `apps/web/next.config.ts` sets `outputFileTracingRoot` and `turbopack.root` explicitly. Verified across 3 clean `node:24-slim` Linux builds (`docs/evidence/v7/linux-build-verification.txt`).
>
> **When redeploying in Vercel Dashboard:** Choose **Redeploy → uncheck "Use existing Build Cache"** so Vercel installs from the updated lockfile and `package.json` manifests.

> **Important reminder before choosing a plan:**
> - **Vercel Hobby (`$0/mo`)** is strictly for **non-commercial preview/personal use**.
> - **Vercel Pro (`$20/mo/seat`)** is required once VIDLOAD runs ads or commercial monetization.
> - **Keep `NEXT_PUBLIC_ALLOW_INDEXING=false`** until live authorized social media downloads pass verification and you approve launch.

---

## Choose Your Deployment Mode on the Vercel Import Screen

Because Vercel detects both `apps/web` and `apps/api`, choose **one** of these two verified modes:

### Mode 1 — Vercel Services (Zero-VPS Preview / Single Project) *(Use right now for `$0` preview!)*
Deploys **both** Next.js (`apps/web`) and Fastify (`apps/api`) together using root [vercel.json](../../vercel.json). Runs cleanly in **fail-closed mode** until an external HTTPS Cobalt host is connected.

- **Mode / Import Option:** **Vercel Services** (repo root with `vercel.json`)
- **Root Directory:** `.` *(repository root — do NOT change to `apps/web`!)*
- **Framework Preset:** Leave auto-detected (defined per service in `vercel.json`: `web` = `nextjs`, `api` = `src/vercel.ts`)
- **Install Command:** Default (`npm ci`)
- **Build Command:** Default *(each service builds automatically via `vercel.json`)*
- **Output Directory:** Default *(handled per service by Vercel Services)*

**Environment Variables (Mode 1):**

| Variable | Preview | Production | Notes |
| :--- | :--- | :--- | :--- |
| `NEXT_PUBLIC_SITE_URL` | `https://vidload.in` | `https://vidload.in` | Canonical origin |
| `NEXT_PUBLIC_ALLOW_INDEXING` | **`false`** | **`false`** *(flip to `true` only at launch)* | Controls `robots.txt`, `sitemap.xml`, `X-Robots-Tag` |
| `VIDLOAD_API_ORIGIN` | *(leave unset)* | *(leave unset)* | Root `vercel.json` routes `/api/*` directly to the `api` service |
| `COBALT_ENABLED` | `false` | `false` *(until external HTTPS Cobalt exists)* | Keeps API safely fail-closed (`422 INTEGRATION_BLOCKED`) |
| `NEXT_PUBLIC_GA4_ID` | *(empty)* | *(empty)* | No active analytics until owner approves |

---

### Mode 2 — Standalone Frontend + Co-located Fastify/Cobalt Backend *(Recommended for High-Bandwidth Production!)*
Avoids Vercel's `$0.15/GB` Fast Data Transfer overage by keeping video streaming on **Oracle Cloud Always Free (10 TB)** or **Hetzner Cloud EU (20 TB, `~$4.50–$7/mo`)**.

1. Deploy `apps/api` + pinned `docker-compose.cobalt.yml` behind HTTPS (e.g., `https://api.vidload.in`). **Never expose Cobalt `:9000` publicly without API key & TLS.**
2. In Vercel Import Screen:
   - **Root Directory:** `apps/web` (uses [apps/web/vercel.json](../../apps/web/vercel.json))
   - **Framework Preset:** `Next.js`
   - **Install Command:** `npm ci`
   - **Build Command:** `npm run build`
   - **Output Directory:** `.next`
3. **Environment Variables (Mode 2):**
   - `VIDLOAD_API_ORIGIN` = your **real** HTTPS backend origin (only enter once deployed — never enter a fake domain or `localhost`!)
   - `NEXT_PUBLIC_SITE_URL` = `https://vidload.in`
   - `NEXT_PUBLIC_ALLOW_INDEXING` = `false` on Preview; `true` only after final launch approval
   - `NEXT_PUBLIC_GA4_ID` = *(empty)*

*(On your external backend host, set `COBALT_ENABLED=true`, `COBALT_URL`, `COBALT_API_KEY`, `COBALT_DIRECT_REDIRECT=true`, `VIDLOAD_DELIVERY_SECRET=<32+ random bytes>`.)*

---

## Domain & SSL Setup (When Approved)
1. Vercel Project → **Settings → Domains** → Add `vidload.in` and `www.vidload.in` (redirect `www` → apex `301`).
2. Update registrar DNS records per Vercel's displayed A / CNAME instructions *(no DNS changes were made by agent)*.
3. Vercel automatically provisions and renews **Let's Encrypt TLS/HTTPS** and sends HSTS headers in production.

## Post-Deploy Verification Checklist
1. Open deployed URL → verify 60-30-10 Precision Slate & Indigo UI, platform icons, zero checkbox, zero horizontal overflow on mobile.
2. Check `/api/health` → verify HTTP `200`, `"status": "ok"`, `"productionReady": false` (until live social tests pass).
3. Check `/api/health/diagnostics` → verify HTTP **`403 FORBIDDEN`** from external internet.
4. Check `/ar/` → verify `<html lang="ar" dir="rtl">` in page source.
5. Check `/robots.txt` → confirms `Disallow: /` while `NEXT_PUBLIC_ALLOW_INDEXING=false`.
6. Check `/youtube-creator-download-guide/` → shows YouTube Studio & Google Takeout buttons, zero fake downloader form.
7. Paste 1 permitted Instagram Reel, Facebook Video, and Snapchat Spotlight URL (only after Cobalt backend is connected) and verify real playback + file download.
