# VIDLOAD.IN — Consolidated Owner Actions

Only items requiring direct owner participation are listed here. **Never send passwords, OTPs, private keys, or API secrets in chat.**

## 1. Approve & Provision Production Hosting (Unblocks Live Social Downloads)
Choose one option:
- **Recommended — Hetzner Cloud EU `CAX11`:** `€6.49/mo` (net, ≈ `$7.00–$7.20/mo`), 2 vCPU ARM64, 4 GB RAM, 40 GB NVMe, `20 TB` included egress, Ubuntu 24.04 LTS, Falkenstein/Nuremberg/Helsinki. Official URL: https://www.hetzner.com/cloud/
  - Use [deploy/all-in-one/](../../../deploy/all-in-one/) for single-VPS hosting (avoids `$20/mo/seat` Vercel Pro commercial fee).
- **Alternative — Oracle Cloud Always Free:** `$0/mo` (2 OCPUs / 12 GB ARM Ampere A1, `10 TB` egress). Requires card verification; subject to `"Out of Host Capacity"` and idle-reclaim policies.

See [HOSTING-DECISION.md](./HOSTING-DECISION.md) and [SERVER-SETUP.md](./SERVER-SETUP.md).

## 2. Supply Authorized Live Test URLs (Unblocks Section B Verification)
Provide **1 permitted public test URL** each (your own content or expressly permitted content):
- Instagram Reel (plus optional video post, photo, and carousel).
- Facebook Video (plus optional Facebook Reel).
- Snapchat Spotlight (plus optional public Story).

## 3. Provide Real Contact & Legal Operator Details (Unblocks Trust/Launch Pages)
Provide verified values to replace pre-launch notices on `/contact/`, `/privacy-policy/`, `/copyright/`:
- General support email (e.g., `support@vidload.in`).
- Privacy request email (e.g., `privacy@vidload.in`).
- Copyright / abuse reporting email & designated agent name.
- Operator legal entity / country/jurisdiction for Terms & Privacy review.

## 4. Vercel Environment Cleanup & Domain Routing
- Confirm in Vercel Dashboard whether any stale `VIDLOAD_API_ORIGIN` pointing at an unprovisioned host (e.g., `https://api.vidload.in`) is set, and remove it until a live HTTPS backend exists.
- Keep `NEXT_PUBLIC_ALLOW_INDEXING=false` until live social downloads pass and owner contact emails are published.
- When moving to the single all-in-one VPS, update DNS `A`/`AAAA` records for `vidload.in` and `www.vidload.in` (no DNS changes performed by agent).

## 5. Human Review Items (Optional Before Full Public Launch)
- Native-speaker QA review of top priority non-English locales (`hi`, `es`, `pt-BR`, `id`, `ar`, `ur`) — currently `AI_DRAFT_PENDING_NATIVE_QA`.
- Legal review of Terms, Privacy Policy, Copyright notice, and `imputnet/cobalt` AGPL-3.0 obligations.
- Real physical-device QA (Android Chrome/Brave, iPhone Safari) and Google Search Console verification for `vidload.in`.
