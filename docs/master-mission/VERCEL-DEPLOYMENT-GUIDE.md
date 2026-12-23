# Vercel deployment guide — VIDLOAD.IN V5.0

## 1. Critical Architecture Fact (Vercel Runtime Limits)
Per official Vercel documentation verified 2026-12-24:
- **Vercel CANNOT run a persistent Docker-based Cobalt container.** Cobalt (`vidload-cobalt`) and Fastify (`apps/api`) **must** run on a separate always-on HTTPS host (VPS / container platform).
- **Function duration:** Hobby max `300 s` (5 min); Pro max `800 s` (1,800 s beta).
- **Request payload:** Default `4.5 MB` (20 MiB opt-in beta on Pro).
- **Bandwidth:** Hobby includes `100 GB/month` Fast Data Transfer (hard-capped); Pro includes `1 TB/month` + overages.
- **Commercial use:** **Vercel Hobby is strictly non-commercial.** Because VIDLOAD plans future ad monetization, production commercial use requires **Vercel Pro (`$20/month/seat` incl. `$20` credit)**.

## 2. Step-by-step owner deployment instructions (when ready)
1. **Deploy the backend separately first** (Fastify `:4000` + pinned `docker-compose.cobalt.yml` behind HTTPS TLS, e.g., `https://api.vidload.in`). Do **not** expose Cobalt `:9000` directly to the public internet.
2. **Import GitHub repository into Vercel:** `https://github.com/sikhotradingin-cmyk/VIDLOAD` (branch `main`).
3. **Set Root Directory to:** `apps/web` (picks up `apps/web/vercel.json`, `framework: nextjs`).
4. **Configure Environment Variables** (see `.env.vercel.example`):
   - `VIDLOAD_API_ORIGIN` = your real HTTPS backend origin (never `localhost`!)
   - `NEXT_PUBLIC_SITE_URL` = `https://vidload.in`
   - `NEXT_PUBLIC_ALLOW_INDEXING` = **`false`** on Preview/Staging; change to **`true`** only after live authorized media verification + native translation QA + legal review!
   - `NEXT_PUBLIC_GA4_ID` = empty until approved.
5. **Deploy a Preview** first and verify all routes, `/api/health/`, real preview playback, and file download.
6. **Attach `vidload.in`** in Vercel Domains only after owner approval and DNS setup.
7. **Enable production indexing** (`NEXT_PUBLIC_ALLOW_INDEXING=true`, redeploy, verify `/robots.txt` and `/sitemap.xml`).

*No Vercel project was deployed, no DNS changed, and no paid plan was purchased in V5.0.*
