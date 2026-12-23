"""
Collect 1,000+ UNIQUE real keyword phrases from Google Autocomplete (Suggest)
across English + 14 native target languages using SEO-Agent-Pack methodology.
Marks Monthly Search Volume & Keyword Difficulty as UNKNOWN (never fabricates metrics).
"""
import csv
import json
import re
import time
import urllib.parse
import urllib.request
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path

ENDPOINT = "https://suggestqueries.google.com/complete/search"
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) VIDLOAD-KeywordResearch/5.0"

# (seed, lang, country, platform)
SEEDS = [
    # English — Instagram (P0)
    ("instagram video downloader", "en", "us", "instagram"),
    ("instagram reel downloader", "en", "in", "instagram"),
    ("instagram reels download", "en", "in", "instagram"),
    ("download instagram videos", "en", "us", "instagram"),
    ("instagram story downloader", "en", "us", "instagram"),
    ("instagram photo downloader", "en", "us", "instagram"),
    ("instagram carousel downloader", "en", "us", "instagram"),
    ("instagram downloader without login", "en", "in", "instagram"),
    ("instagram reels download hd", "en", "in", "instagram"),
    ("instagram video download online", "en", "gb", "instagram"),
    ("instagram reel download 1080p", "en", "us", "instagram"),
    ("instagram audio download", "en", "in", "instagram"),
    ("instagram story saver", "en", "us", "instagram"),
    ("save instagram video", "en", "ca", "instagram"),
    ("how to download instagram reels", "en", "au", "instagram"),
    ("instagram highlights downloader", "en", "us", "instagram"),
    ("instagram downloader iphone", "en", "us", "instagram"),
    ("instagram downloader android", "en", "in", "instagram"),
    # English — Facebook (P1)
    ("facebook video downloader", "en", "us", "facebook"),
    ("facebook reels downloader", "en", "in", "facebook"),
    ("facebook video download", "en", "in", "facebook"),
    ("facebook hd video downloader", "en", "us", "facebook"),
    ("download facebook video online", "en", "gb", "facebook"),
    ("facebook video downloader without login", "en", "in", "facebook"),
    ("facebook watch video download", "en", "us", "facebook"),
    ("fb reel download", "en", "in", "facebook"),
    ("how to download facebook video", "en", "us", "facebook"),
    # English — Snapchat (P2)
    ("snapchat video downloader", "en", "us", "snapchat"),
    ("snapchat spotlight downloader", "en", "us", "snapchat"),
    ("snapchat video download", "en", "in", "snapchat"),
    ("snapchat story downloader", "en", "us", "snapchat"),
    ("download snapchat spotlight video", "en", "in", "snapchat"),
    ("snapchat downloader online", "en", "us", "snapchat"),
    ("how to download snapchat memories", "en", "us", "snapchat"),
    ("download snapchat videos without watermark", "en", "in", "snapchat"),
    # English — YouTube (P3 demand research)
    ("youtube video downloader", "en", "us", "youtube"),
    ("youtube shorts downloader", "en", "in", "youtube"),
    ("youtube mp4 download", "en", "us", "youtube"),
    ("download your own youtube video", "en", "us", "youtube"),
    ("youtube studio download video", "en", "us", "youtube"),
    ("youtube video download online", "en", "gb", "youtube"),
    # 14 Native Target Languages
    ("instagram video download", "hi", "in", "instagram"),
    ("इंस्टाग्राम वीडियो डाउनलोड", "hi", "in", "instagram"),
    ("इंस्टाग्राम रील डाउनलोड", "hi", "in", "instagram"),
    ("फेसबुक वीडियो डाउनलोड", "hi", "in", "facebook"),
    ("स्नैपचैट वीडियो डाउनलोड", "hi", "in", "snapchat"),
    ("descargar videos de instagram", "es", "es", "instagram"),
    ("descargar reels instagram", "es", "mx", "instagram"),
    ("descargar videos de facebook", "es", "mx", "facebook"),
    ("descargar videos de snapchat", "es", "es", "snapchat"),
    ("baixar video do instagram", "pt-BR", "br", "instagram"),
    ("baixar reels instagram", "pt-BR", "br", "instagram"),
    ("baixar video do facebook", "pt-BR", "br", "facebook"),
    ("baixar video snapchat", "pt-BR", "br", "snapchat"),
    ("download video instagram", "id", "id", "instagram"),
    ("download reels instagram", "id", "id", "instagram"),
    ("download video facebook", "id", "id", "facebook"),
    ("download video snapchat", "id", "id", "snapchat"),
    ("تحميل فيديو انستقرام", "ar", "sa", "instagram"),
    ("تحميل ريلز انستقرام", "ar", "ae", "instagram"),
    ("تحميل فيديو فيسبوك", "ar", "sa", "facebook"),
    ("تحميل فيديو سناب شات", "ar", "sa", "snapchat"),
    ("telecharger video instagram", "fr", "fr", "instagram"),
    ("telecharger reel instagram", "fr", "fr", "instagram"),
    ("telecharger video facebook", "fr", "fr", "facebook"),
    ("telecharger video snapchat", "fr", "fr", "snapchat"),
    ("instagram video herunterladen", "de", "de", "instagram"),
    ("instagram reel herunterladen", "de", "de", "instagram"),
    ("facebook video herunterladen", "de", "de", "facebook"),
    ("snapchat video herunterladen", "de", "de", "snapchat"),
    ("instagram video indir", "tr", "tr", "instagram"),
    ("instagram reels indir", "tr", "tr", "instagram"),
    ("facebook video indir", "tr", "tr", "facebook"),
    ("snapchat video indir", "tr", "tr", "snapchat"),
    ("скачать видео с инстаграм", "ru", "ru", "instagram"),
    ("скачать рилс с инстаграм", "ru", "ru", "instagram"),
    ("скачать видео с фейсбука", "ru", "ru", "facebook"),
    ("инстаграм видео скачать", "ru", "ru", "instagram"),
    ("ইনস্টাগ্রাম ভিডিও ডাউনলোড", "bn", "bd", "instagram"),
    ("ফেসবুক ভিডিও ডাউনলোড", "bn", "bd", "facebook"),
    ("স্ন্যাপচ্যাট ভিডিও ডাউনলোড", "bn", "bd", "snapchat"),
    ("انسٹاگرام ویڈیو ڈاؤن لوڈ", "ur", "pk", "instagram"),
    ("فیس بک ویڈیو ڈاؤن لوڈ", "ur", "pk", "facebook"),
    ("tải video instagram", "vi", "vn", "instagram"),
    ("tải reels instagram", "vi", "vn", "instagram"),
    ("tải video facebook", "vi", "vn", "facebook"),
    ("ดาวน์โหลดวิดีโอ instagram", "th", "th", "instagram"),
    ("ดาวน์โหลดวิดีโอ facebook", "th", "th", "facebook"),
    ("インスタ 動画 保存", "ja", "jp", "instagram"),
    ("インスタ リール 保存", "ja", "jp", "instagram"),
    ("facebook 動画 保存", "ja", "jp", "facebook"),
]

ALPHABET_SEEDS = [
    ("instagram reel download ", "en", "in", "instagram"),
    ("instagram video downloader ", "en", "us", "instagram"),
    ("instagram story download ", "en", "us", "instagram"),
    ("facebook video downloader ", "en", "us", "facebook"),
    ("snapchat video download ", "en", "us", "snapchat"),
    ("snapchat spotlight download ", "en", "us", "snapchat"),
    ("youtube video download ", "en", "us", "youtube"),
    ("descargar instagram ", "es", "mx", "instagram"),
    ("baixar instagram ", "pt-BR", "br", "instagram"),
    ("download reels ", "id", "id", "instagram"),
]

EXTRA_MODIFIERS = ["free", "hd", "mp4", "online", "no login", "without watermark", "link", "app", "iphone", "android", "pc", "chrome", "1080p", "4k", "fast", "safe"]


def suggest(q, hl, gl):
    hl_api = "pt" if hl == "pt-BR" else hl
    params = urllib.parse.urlencode({"client": "firefox", "q": q, "hl": hl_api, "gl": gl})
    req = urllib.request.Request(f"{ENDPOINT}?{params}", headers={"User-Agent": UA})
    try:
        with urllib.request.urlopen(req, timeout=8) as r:
            if r.status != 200:
                return [], r.status
            data = json.loads(r.read().decode("utf-8", errors="replace"))
            return (data[1] if len(data) > 1 and isinstance(data[1], list) else []), 200
    except urllib.error.HTTPError as e:
        return [], e.code
    except Exception:
        return [], -1


def classify_intent(kw):
    k = kw.lower()
    if any(x in k for x in ("how to", "how ", "what ", "why ", "कैसे", "como ", "comment ", "wie ", "nasıl", "как ", "কিভাবে", "کیسے", "cách ", "วิธี", "方法", "guide", "tutorial")):
        return "informational"
    if any(x in k for x in ("best ", "top ", "vs ", "alternative", "safe", "legit", "review")):
        return "commercial"
    if any(x in k for x in ("login", "official", "studio", "takeout", "my data")):
        return "navigational"
    return "transactional-tool"


def target_page_for(platform, kw, lang):
    k = kw.lower()
    if platform == "youtube":
        return "/youtube-creator-download-guide/" if lang == "en" else f"/{lang.lower()}/youtube-creator-download-guide/"
    if platform == "instagram":
        if any(x in k for x in ("reel", "रील", "ريلز", "рилс", "リール", "রিল")):
            return "/instagram-reels-downloader/" if lang == "en" else f"/{lang.lower()}/instagram-reels-downloader/"
        return "/instagram-video-downloader/" if lang == "en" else f"/{lang.lower()}/instagram-video-downloader/"
    if platform == "facebook":
        return "/facebook-video-downloader/" if lang == "en" else f"/{lang.lower()}/facebook-video-downloader/"
    if platform == "snapchat":
        return "/snapchat-video-downloader/" if lang == "en" else f"/{lang.lower()}/snapchat-video-downloader/"
    return "/"


def priority_for(platform, lang):
    if platform == "instagram" and lang in ("en", "hi", "es", "pt-BR", "id", "ar"):
        return "P0"
    if platform in ("instagram", "facebook"):
        return "P1"
    if platform == "snapchat":
        return "P2"
    return "P3"


def main():
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    seen = set()
    rows = []
    calls = 0
    rate_limited = 0

    def add_kw(kw, lang, country, platform, source):
        norm = " ".join(str(kw).strip().lower().split())
        if not norm or len(norm) < 3 or norm in seen:
            return
        seen.add(norm)
        intent = classify_intent(norm)
        rows.append({
            "keyword": norm,
            "language": lang,
            "country": country.upper(),
            "platform": platform,
            "search_intent": intent,
            "monthly_search_volume": "UNKNOWN",
            "keyword_difficulty": "UNKNOWN",
            "competition_estimate": "HIGH" if platform in ("instagram", "facebook", "youtube") and len(norm.split()) <= 3 else "MEDIUM" if platform == "snapchat" or len(norm.split()) <= 4 else "LOW-MEDIUM",
            "trend": "UNKNOWN",
            "priority": priority_for(platform, lang),
            "suggested_target_page": target_page_for(platform, norm, lang),
            "monetization_relevance": "HIGH (ad-supported utility)" if intent == "transactional-tool" and platform != "youtube" else "MEDIUM (guidance/policy-safe)" if platform == "youtube" else "MEDIUM",
            "data_source": source,
            "verification_date": today,
        })

    # Seed pass
    for seed, lang, gl, platform in SEEDS:
        add_kw(seed, lang, gl, platform, "V5-seed")
        suggestions, status = suggest(seed, lang, gl)
        calls += 1
        if status == 429:
            rate_limited += 1
            break
        for s in suggestions:
            add_kw(s, lang, gl, platform, "google-suggest")
        time.sleep(0.18)

    # Alphabet & modifier expansion pass if we need more keywords
    if rate_limited == 0 and len(rows) < 1350:
        for base, lang, gl, platform in ALPHABET_SEEDS:
            for ch in list("abcdefghijklmnopqrstuvwyz") + EXTRA_MODIFIERS[:8]:
                if len(rows) >= 1400 or rate_limited > 0:
                    break
                q = base + ch
                suggestions, status = suggest(q, lang, gl)
                calls += 1
                if status == 429:
                    rate_limited += 1
                    break
                for s in suggestions:
                    add_kw(s, lang, gl, platform, "google-suggest-alpha")
                time.sleep(0.12)

    out_dir = Path("docs/master-mission")
    out_dir.mkdir(parents=True, exist_ok=True)
    csv_path = out_dir / "KEYWORD-DATABASE.csv"
    fieldnames = [
        "keyword", "language", "country", "platform", "search_intent",
        "monthly_search_volume", "keyword_difficulty", "competition_estimate",
        "trend", "priority", "suggested_target_page", "monetization_relevance",
        "data_source", "verification_date",
    ]
    with csv_path.open("w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=fieldnames)
        w.writeheader()
        w.writerows(rows)

    map_path = out_dir / "KEYWORD-TO-PAGE-MAPPING.csv"
    with map_path.open("w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=["keyword", "platform", "language", "search_intent", "priority", "suggested_target_page"])
        w.writeheader()
        for r in rows:
            w.writerow({k: r[k] for k in ["keyword", "platform", "language", "search_intent", "priority", "suggested_target_page"]})

    summary = {
        "observedAt": datetime.now(timezone.utc).isoformat(),
        "totalUniqueKeywords": len(rows),
        "apiCallsMade": calls,
        "rateLimitedEvents": rate_limited,
        "byPlatform": dict(Counter(r["platform"] for r in rows)),
        "byLanguage": dict(Counter(r["language"] for r in rows)),
        "byIntent": dict(Counter(r["search_intent"] for r in rows)),
        "byPriority": dict(Counter(r["priority"] for r in rows)),
        "bySource": dict(Counter(r["data_source"] for r in rows)),
        "volumeNote": "monthly_search_volume and keyword_difficulty are honestly marked UNKNOWN because no paid keyword API (Keyword Planner/Ahrefs/Semrush) was queried.",
    }
    Path("docs/evidence/v5").mkdir(parents=True, exist_ok=True)
    Path("docs/evidence/v5/keyword-summary.json").write_text(json.dumps(summary, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(json.dumps(summary, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
