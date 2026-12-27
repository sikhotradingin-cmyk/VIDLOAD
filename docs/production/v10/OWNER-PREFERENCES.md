# VIDLOAD.IN — Owner Preferences & Guardrails

## Product & UX Preferences
- **Frictionless flow:** `COPY LINK → PASTE LINK → DOWNLOAD → SAVE MEDIA`. No login, registration, OTP, countdown timers, pop-ups, or mandatory `"I have permission"` checkbox.
- **Concise rights notice:** Replace checkboxes with a calm, unobtrusive notice while keeping backend authorization enforcement mandatory.
- **Brand identity:** Original Precision Slate & Indigo palette (`#F8FAFC` / `#FFFFFF` / `#4F46E5`), clean V-download squircle mark, recognizable CC0 social platform icons (Instagram, Facebook, Snapchat, YouTube Guide). Always spell `VIDLOAD` uppercase.
- **No developer jargon on public pages:** Never show `"Live verification pending"`, `"Cobalt 11.7.1"`, `"local MVP"`, `"OWNER PENDING"`, or raw stack traces / `Unexpected token` errors to consumers.
- **Honest capabilities:** Never fabricate working downloads, fake 4K/1080p guarantees, fake ratings, or fake testimonials. YouTube remains Creator Export Guidance (`studio.youtube.com` / `takeout.google.com`).

## Cost & Infrastructure Preferences
- **Lowest sustainable cost:** Prefer single all-in-one VPS (Hetzner EU `CAX11` at `€6.49/mo` ≈ `$7/mo`, `20 TB` egress) over Vercel Pro (`$20/mo/seat`) + external VPS (`~$27/mo`).
- **No unauthorized spending:** Never purchase hosting, domains, APIs, or activate paid billing without explicit owner approval.

## Safety, Privacy & Release Rules
- Never request passwords, OTPs, private keys, or API secrets in chat.
- Never commit real `.env` secrets, private media, or force-push to `main`.
- Keep `NEXT_PUBLIC_ALLOW_INDEXING=false` until the primary downloader is live-verified and owner launch conditions are met.
- Never activate ads or analytics tracking IDs until approved.
- Preserve existing working code, Git history, and `docs/seo/vidload-20k-mission/` research.
- Environment constraint: Windows PowerShell 5.1 (`npm.cmd`, `npx.cmd`, `;` chaining — never `&&` or `||`).
