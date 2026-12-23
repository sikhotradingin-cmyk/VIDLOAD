# GitHub release report — VIDLOAD.IN V5.0

Date: 2026-12-24 UTC.
Repository: **`https://github.com/sikhotradingin-cmyk/VIDLOAD`** (public, originally empty, owned by `sikhotradingin-cmyk`).
Branch pushed: **`main`** (preserving full linear history without force-push).

## Preserved commit chain
- `7a352ff4c47612ada6a6ae0da8d91d70f7a0f7d6` — Part 1 verified foundation checkpoint (Codex)
- `b7a9a84` — Part 2A + V2.1 checkpoint (Instagram/Facebook/Snapchat contracts & research)
- `68e46fc` — V3.0 Cobalt local MVP checkpoint (pinned `imputnet/cobalt:11`, streaming delivery, Lighthouse `99`/`100`)
- **`38eb5dc00cb769a31eeb25fa29bcfc6334ac5236`** — V5.0 Global Release (15 languages, 1,402 unique real keywords, 27-competitor audit, 105 static routes, Vercel-ready SEO/AEO/GEO), verified on `origin/main` via `git ls-remote origin` and `gh api repos/sikhotradingin-cmyk/VIDLOAD/commits/main`

## V5.0 production-build Lighthouse scores (`next start`)
- `/` Mobile: **`99 / 100 / 96 / 66`** (`FCP/LCP 0.8 s`, `CLS 0`, `TBT 140 ms`)
- `/` Desktop: **`100 / 100 / 96 / 66`** (`FCP/LCP 0.2 s`, `CLS 0`, `TBT 0 ms`)
- `/instagram-reels-downloader/` Mobile: **`100 / 100 / 96 / 66`** (`FCP/LCP 0.8 s`, `CLS 0`, `TBT 60 ms`)

## Secret & hygiene verification
- Confirmed ignored by Git (`git check-ignore -v`): `.env.local`, `cobalt/keys.json`, `tmp/`.
- Zero `node_modules`, `.next` build caches, private media, or credentials committed.
- Environment templates included: `.env.example`, `.env.instagram.example`, `.env.cobalt.example`, `.env.vercel.example`, `cobalt/keys.example.json`.
- Notice files included: AGPL-3.0 upstream credit in `COBALT-LICENSE-REVIEW.md` and `apps/web/app/terms-of-service/page.tsx`.
