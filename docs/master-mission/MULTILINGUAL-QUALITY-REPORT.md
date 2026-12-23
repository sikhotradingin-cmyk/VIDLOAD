# Multilingual quality report — V5.0

Updated 2026-12-24 UTC. Honest review of translation completeness and native review gate.

## 1. What is translated natively for all 15 locales
- Navigation labels (`navHome`, `navIgReels`, `navIgVideo`, `navFbVideo`, `navSnapVideo`, `navYtGuide`)
- Privacy chip (`No social passwords` equivalents)
- Hero H1 line 1, accent word, and hero description
- URL input placeholder, Paste button, Clear URL aria-label, permission checkbox, Check media / Checking buttons, Sample button, Download button, Check another link button
- Page `<title>` & `<meta description>` for all 15 homepages
- Full tool-page H1/subtitle/metadata for `hi`, `es`, `pt-BR`, `id`, `ar` (all 4 downloader tools) and `instagram-reels` for `fr`, `de`, `tr`, `ru`

## 2. Honest gap before global production indexing
- Secondary body copy (3-step guide, FAQ answers, secondary tool titles for `bn`, `ur`, `vi`, `th`, `ja`, and footer legal drafts) currently falls back cleanly to English strings via `makeStrings()` so zero keys are ever empty or broken.
- **Native speaker QA required** before turning `NEXT_PUBLIC_ALLOW_INDEXING=true` globally for non-English secondary copy. This prevents shipping unreviewed machine-translated legal or technical wording.
