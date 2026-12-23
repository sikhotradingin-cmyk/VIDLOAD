# International SEO strategy — Project Global Domination V5.0

Date: 2026-12-24 UTC.

## 1. All 15 target languages implemented

| # | Locale | URL Segment | `hreflang` | Native Name | Direction | Localized Tool Routes |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `en` | `/` (root) | `en` + `x-default` | English | LTR | 6 (Home + 5 core clusters) |
| 2 | `hi` | `/hi/` | `hi` | हिन्दी | LTR | 6 |
| 3 | `es` | `/es/` | `es` | Español | LTR | 6 (native slugs: `descargar-reels-instagram`, etc.) |
| 4 | `pt-BR` | `/pt-br/` | `pt-BR` | Português (BR) | LTR | 6 (native slugs: `baixar-reels-instagram`, etc.) |
| 5 | `id` | `/id/` | `id` | Bahasa Indonesia | LTR | 6 (native slugs: `download-reels-instagram`, etc.) |
| 6 | `ar` | `/ar/` | `ar` | العربية | **RTL** | 6 |
| 7 | `fr` | `/fr/` | `fr` | Français | LTR | 6 (native slugs: `telecharger-reels-instagram`, etc.) |
| 8 | `de` | `/de/` | `de` | Deutsch | LTR | 6 (native slugs: `instagram-reels-herunterladen`, etc.) |
| 9 | `tr` | `/tr/` | `tr` | Türkçe | LTR | 6 (native slugs: `instagram-reels-indir`, etc.) |
| 10 | `ru` | `/ru/` | `ru` | Русский | LTR | 6 (native slugs: `skachat-rils-instagram`, etc.) |
| 11 | `bn` | `/bn/` | `bn` | বাংলা | LTR | 6 |
| 12 | `ur` | `/ur/` | `ur` | اردو | **RTL** | 6 |
| 13 | `vi` | `/vi/` | `vi` | Tiếng Việt | LTR | 6 (native slugs: `tai-reels-instagram`, etc.) |
| 14 | `th` | `/th/` | `th` | ไทย | LTR | 6 |
| 15 | `ja` | `/ja/` | `ja` | 日本語 | LTR | 6 (native slugs: `instagram-reels-save`, etc.) |

**Total statically prerendered multilingual home/tool pages: `90` (`15 × 6`), plus trust/policy/AEO/technical routes = `105` total Next.js static pages.**

## 2. Reciprocal `hreflang` & `x-default`
- Implemented in `apps/web/app/lib/i18n.ts` (`buildHreflangAlternates()`) and verified by `tests/seo-international.test.ts` (`15` locales + `x-default` = `16` links per page).
- Every localized page links reciprocally to all 14 siblings + English root + `x-default`.
- Dynamic sitemap (`apps/web/app/sitemap.ts`) emits `alternates.languages` when `NEXT_PUBLIC_ALLOW_INDEXING=true`.

## 3. RTL layout support
- Both Arabic (`ar`) and Urdu (`ur`) render with `dir="rtl"` and native scripts, verified via automated E2E (`tests/e2e/workflow.spec.ts`) and unit tests (`tests/locale-routes.test.ts`).
