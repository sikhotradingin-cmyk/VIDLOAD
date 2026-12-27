# VIDLOAD.IN V10.0 — Multilingual QA Audit (15 Locales)

Updated: 2026-12-27 (Project Titan V10.0, Agent 3).

**Honest review disclosure:** All non-English strings in [i18n.ts](../../../apps/web/app/lib/i18n.ts) are **`AI_DRAFT_PENDING_NATIVE_QA`**. Native-speaker review is recommended prior to enabling public production indexing (`NEXT_PUBLIC_ALLOW_INDEXING=true`) for non-English locales.

## 1. What Was Fixed in V10.0

- Removed developer-facing jargon (`"Live verification pending"`, `"V8.0 GLOBAL PLATFORM"`, `"Self-hosted engine"`) across **all 15 locales** and replaced `statusPending` with localized `"Temporarily unavailable"` wording.
- Added and translated **20 new `LocaleStrings` keys** across **all 15 locales** (zero English fallback):
  - Navigation/accessibility: `skipToContent`, `languageLabel`
  - Recovery actions: `retryBtn`, `refreshLinkBtn`
  - Honest quality selector prefix: `upToPrefix` (renders `"Up to 1080p"` / localized equivalent; default changed to `'max'` / `Original / Best available`)
  - URL detection hints: `detectUnsupported`, `detectInvalidUrl`, `detectSample`
  - Supported platform row descriptions: `platformIgDesc`, `platformFbDesc`, `platformSnapDesc`, `platformYtDesc` (fixes V8.0 Arabic/RTL screenshot displaying English platform labels)
  - Footer navigation: `footerAbout`, `footerContact`, `footerFaq`, `footerPrivacy`, `footerTerms`, `footerCopyright`, `footerDisclaimer`, `footerYtGuide`
- Added missing localized `toolTitles` (`h1`, `sub`, `metaTitle`, `metaDesc` for all 5 tool pages) for `bn`, `ur`, `vi`, `th`, and `ja` so zero locales fall back to English tool headings.
- Wired `footerYtGuide` to `getToolHref('youtube-guide', locale)` in [site-chrome.tsx](../../../apps/web/app/components/site-chrome.tsx) so users retain their selected language when visiting the YouTube Creator Guide.

## 2. Full 15-Locale Audit Table

| Locale | `htmlLang` | `dir` | `statusPending` | Platform Rows Localized | Footer Links Localized | Tool Titles Localized | Retry / Refresh / Detect Keys | Review Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `en` | `en` | `ltr` | `Temporarily unavailable` | Yes | Yes | Yes (5/5) | Yes | Source baseline |
| `hi` | `hi` | `ltr` | `अस्थायी रूप से अनुपलब्ध` | Yes | Yes | Yes (5/5) | Yes | `AI_DRAFT_PENDING_NATIVE_QA` |
| `es` | `es` | `ltr` | `Temporalmente no disponible` | Yes | Yes | Yes (5/5) | Yes | `AI_DRAFT_PENDING_NATIVE_QA` |
| `pt-BR` | `pt-BR` | `ltr` | `Temporariamente indisponível` | Yes | Yes | Yes (5/5) | Yes | `AI_DRAFT_PENDING_NATIVE_QA` |
| `id` | `id` | `ltr` | `Tidak tersedia sementara` | Yes | Yes | Yes (5/5) | Yes | `AI_DRAFT_PENDING_NATIVE_QA` |
| `ar` | `ar` | `rtl` | `غير متوفر مؤقتًا` | Yes | Yes | Yes (5/5) | Yes | `AI_DRAFT_PENDING_NATIVE_QA` |
| `fr` | `fr` | `ltr` | `Temporairement indisponible` | Yes | Yes | Yes (5/5) | Yes | `AI_DRAFT_PENDING_NATIVE_QA` |
| `de` | `de` | `ltr` | `Vorübergehend nicht verfügbar` | Yes | Yes | Yes (5/5) | Yes | `AI_DRAFT_PENDING_NATIVE_QA` |
| `tr` | `tr` | `ltr` | `Geçici olarak kullanılamıyor` | Yes | Yes | Yes (5/5) | Yes | `AI_DRAFT_PENDING_NATIVE_QA` |
| `ru` | `ru` | `ltr` | `Временно недоступно` | Yes | Yes | Yes (5/5) | Yes | `AI_DRAFT_PENDING_NATIVE_QA` |
| `bn` | `bn` | `ltr` | `সাময়িকভাবে অনুপলব্ধ` | Yes | Yes | Yes (5/5) | Yes | `AI_DRAFT_PENDING_NATIVE_QA` |
| `ur` | `ur` | `rtl` | `عارضی طور پر دستیاب نہیں` | Yes | Yes | Yes (5/5) | Yes | `AI_DRAFT_PENDING_NATIVE_QA` |
| `vi` | `vi` | `ltr` | `Tạm thời không khả dụng` | Yes | Yes | Yes (5/5) | Yes | `AI_DRAFT_PENDING_NATIVE_QA` |
| `th` | `th` | `ltr` | `ไม่พร้อมใช้งานชั่วคราว` | Yes | Yes | Yes (5/5) | Yes | `AI_DRAFT_PENDING_NATIVE_QA` |
| `ja` | `ja` | `ltr` | `一時的に利用不可` | Yes | Yes | Yes (5/5) | Yes | `AI_DRAFT_PENDING_NATIVE_QA` |

## 3. RTL & Known Remaining Gaps

- **RTL (`ar`, `ur`):** `dir: 'rtl'` preserved on both locales; skip link, hero, tool bar, URL detection pills, quality options, retry/refresh buttons, supported platform rows, FAQ, and footer links are now translated with zero English fallback for UI labels. Visual screenshot inspection after CSS merge (Agent 2) is still required to confirm final RTL spacing and bidi alignment.
- **Unchanged non-owned components:** `language-switcher.tsx` signature was intentionally left unchanged because it is outside Agent 3's file ownership; `t.languageLabel` is ready in `LocaleStrings` if wired in a future pass.
- **English-only legal/info routes:** `/about/`, `/contact/`, `/copyright/`, `/privacy-policy/`, `/terms-of-service/`, `/disclaimer/`, and `/faq/` remain English-only canonical pages pending legal review and native localization. Footer links from localized pages point to those canonical English pages, except the YouTube Creator Guide link which preserves the user's locale.
