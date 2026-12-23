# Keyword research report — Project Global Domination V5.0

Observed 2026-12-24 UTC via real Google Autocomplete (`scripts/collect-keywords-v5.py`, following `SEO-Agent-Pack/keyword-research/SKILL.md` methodology).
- **Full dataset CSV:** [KEYWORD-DATABASE.csv](./KEYWORD-DATABASE.csv) (**1,402 unique deduplicated keywords**)
- **Page mapping CSV:** [KEYWORD-TO-PAGE-MAPPING.csv](./KEYWORD-TO-PAGE-MAPPING.csv)
- **Raw summary JSON:** [keyword-summary.json](../evidence/v5/keyword-summary.json)

## 1. Collection summary (zero fabricated volumes)
- **Total unique deduplicated keywords:** **`1,402`** (target ≥ 1,000 exceeded!)
- **API calls made:** `334` | **Rate-limited (`429`) events:** `0`
- **Sources:** `google-suggest-alpha` (`854`), `google-suggest` (`457`), `V5-seed` (`91`)
- **Monthly Search Volume & Keyword Difficulty:** Honestly marked **`UNKNOWN`** because no paid API (Google Keyword Planner / Ahrefs / Semrush) was queried.

## 2. Breakdown by platform
| Platform | Unique Keywords | Role in VIDLOAD |
| --- | --- | --- |
| **Instagram** | **498** | P0 core utility (`/instagram-reels-downloader/`, `/instagram-video-downloader/`) |
| **Snapchat** | **418** | P2 underserved opportunity (`/snapchat-video-downloader/`) |
| **Facebook** | **263** | P1 core utility (`/facebook-video-downloader/`) |
| **YouTube** | **223** | P3 demand research only (official creator guide `/youtube-creator-download-guide/`) |

## 3. Breakdown by language (15 target markets)
`en`: **1,050** | `es`: 78 | `ru`: 33 | `fr`: 32 | `de`: 27 | `ja`: 27 | `vi`: 24 | `tr`: 22 | `id`: 21 | `bn`: 20 | `hi`: 19 | `ar`: 16 | `th`: 16 | `ur`: 9 | `pt-BR`: 8

## 4. Breakdown by search intent & priority
- **Intent:** `transactional-tool` (`1,348`), `informational` (`39`), `navigational` (`9`), `commercial` (`6`)
- **Priority:** `P0` (`388`), `P1` (`373`), `P2` (`418`), `P3` (`223`)
