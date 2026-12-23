"""
Deep public competitor HTTP/SEO audit for VIDLOAD V5.0.
Read-only bounded requests; never bypasses Cloudflare/CAPTCHA/bot blocks.
Records 403/429/timeout/block statuses honestly.
"""
import concurrent.futures
import json
import re
import time
import urllib.error
import urllib.request
from datetime import datetime, timezone
from html.parser import HTMLParser
from pathlib import Path

COMPETITORS = [
    ("fastdl.app", "https://fastdl.app/", "Instagram", "1-3"),
    ("indown.io", "https://indown.io/", "Instagram", "2-5"),
    ("savefrom.net", "https://en.savefrom.net/", "Multi (IG/FB/YT)", "1-5"),
    ("snapsave.app", "https://snapsave.app/", "Instagram/Facebook", "1-4"),
    ("sssinstagram.com", "https://sssinstagram.com/", "Instagram", "2-6"),
    ("snapgram.io", "https://snapgram.io/", "Instagram", "3-8"),
    ("fdownloader.net", "https://fdownloader.net/", "Facebook", "1-4"),
    ("fdown.net", "https://fdown.net/", "Facebook", "1-5"),
    ("fbsave.io", "https://fbsave.io/", "Facebook", "4-10"),
    ("snapwc.com", "https://snapwc.com/", "Facebook", "5-12"),
    ("snaptodown.com", "https://snaptodown.com/", "Snapchat", "1-5"),
    ("getindevice.com", "https://getindevice.com/snapchat-downloader/", "Snapchat/Multi", "2-6"),
    ("solyptube.com", "https://solyptube.com/snapchat-video-downloader/", "Snapchat/Multi", "3-8"),
    ("allvideodown.net", "https://allvideodown.net/", "Snapchat/Multi", "3-10"),
    ("socialking.in", "https://socialking.in/", "Snapchat/Multi", "4-10"),
    ("snapany.com", "https://snapany.com/", "YouTube/Multi", "2-6"),
    ("www-y2mate.com", "https://www-y2mate.com/", "YouTube", "2-8"),
    ("cobalt.tools", "https://cobalt.tools/", "Multi (OSS)", "Direct/Brand"),
    ("igram.world", "https://igram.world/", "Instagram", "2-8"),
    ("storysaver.net", "https://www.storysaver.net/", "Instagram Stories", "1-6"),
    ("inflact.com", "https://inflact.com/downloader/instagram/video/", "Instagram", "3-10"),
    ("getfvid.com", "https://www.getfvid.com/", "Facebook", "3-9"),
    ("getmyfb.com", "https://getmyfb.com/", "Facebook", "3-10"),
    ("snapdownloader.com", "https://snapdownloader.com/", "Desktop Multi", "4-12"),
    ("saveinsta.to", "https://saveinsta.to/", "Instagram", "2-7"),
    ("toolforyou.in", "https://toolforyou.in/", "Instagram/Multi", "5-15"),
    ("smallseotools.com", "https://smallseotools.com/facebook-video-downloader/", "Facebook/SEO Suite", "4-10"),
]

UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"


class MetaParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.title = ""
        self._in_title = False
        self.description = ""
        self.canonical = ""
        self.viewport = ""
        self.robots_meta = ""
        self.lang = ""
        self.dir = ""
        self.h1 = []
        self._in_h1 = False
        self.h2_count = 0
        self.h3_count = 0
        self.hreflangs = []
        self.jsonld_types = []
        self._in_jsonld = False
        self._jsonld_buf = []
        self.script_count = 0
        self.external_scripts = []
        self.has_ads_hint = False
        self.internal_links = set()

    def handle_starttag(self, tag, attrs):
        a = {k.lower(): (v or "") for k, v in attrs}
        if tag == "html":
            self.lang = a.get("lang", "")
            self.dir = a.get("dir", "")
        elif tag == "title" and not self.title:
            self._in_title = True
        elif tag == "meta":
            name = a.get("name", "").lower()
            content = a.get("content", "")
            if name == "description" and not self.description:
                self.description = content.strip()
            elif name == "viewport":
                self.viewport = content.strip()
            elif name == "robots":
                self.robots_meta = content.strip()
        elif tag == "link":
            rel = a.get("rel", "").lower()
            if "canonical" in rel and not self.canonical:
                self.canonical = a.get("href", "")
            if "alternate" in rel and a.get("hreflang"):
                self.hreflangs.append(a.get("hreflang").lower())
        elif tag == "h1":
            self._in_h1 = True
        elif tag == "h2":
            self.h2_count += 1
        elif tag == "h3":
            self.h3_count += 1
        elif tag == "script":
            self.script_count += 1
            src = a.get("src", "")
            if src:
                self.external_scripts.append(src)
                if any(k in src.lower() for k in ("googlesyndication", "doubleclick", "adsbygoogle", "adsterra", "propeller", "monetag")):
                    self.has_ads_hint = True
            if "ld+json" in a.get("type", "").lower():
                self._in_jsonld = True
                self._jsonld_buf = []
        elif tag == "a":
            href = a.get("href", "")
            if href.startswith("/") and not href.startswith("//"):
                self.internal_links.add(href.split("?")[0].split("#")[0])

    def handle_endtag(self, tag):
        if tag == "title":
            self._in_title = False
        elif tag == "h1":
            self._in_h1 = False
        elif tag == "script" and self._in_jsonld:
            self._in_jsonld = False
            raw = "".join(self._jsonld_buf).strip()
            if raw:
                try:
                    data = json.loads(raw)
                    items = data if isinstance(data, list) else data.get("@graph", [data]) if isinstance(data, dict) else []
                    for it in items:
                        if isinstance(it, dict) and "@type" in it:
                            t = it["@type"]
                            if isinstance(t, list):
                                self.jsonld_types.extend(str(x) for x in t)
                            else:
                                self.jsonld_types.append(str(t))
                except Exception:
                    self.jsonld_types.append("PARSE_ERROR")

    def handle_data(self, data):
        if self._in_title:
            self.title += data
        elif self._in_h1:
            if not self.h1:
                self.h1.append("")
            self.h1[-1] += data
        elif self._in_jsonld:
            self._jsonld_buf.append(data)


def fetch_url(url, timeout=10, max_bytes=350_000):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "text/html,application/xml,text/plain,*/*"})
    t0 = time.perf_counter()
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            body = r.read(max_bytes)
            ms = round((time.perf_counter() - t0) * 1000, 1)
            return r.status, body.decode("utf-8", errors="replace"), ms, dict(r.headers), None
    except urllib.error.HTTPError as e:
        ms = round((time.perf_counter() - t0) * 1000, 1)
        return e.code, "", ms, {}, f"HTTP {e.code}"
    except Exception as e:
        ms = round((time.perf_counter() - t0) * 1000, 1)
        return None, "", ms, {}, f"{type(e).__name__}: {str(e)[:120]}"


def audit_one(entry):
    domain, url, focus, observed_rank = entry
    status, html, ms, headers, err = fetch_url(url)
    record = {
        "domain": domain,
        "url": url,
        "platformFocus": focus,
        "observedSerpRankHint": observed_rank,
        "observedAt": datetime.now(timezone.utc).isoformat(),
        "httpStatus": status,
        "latencyMs": ms,
        "htmlBytes": len(html.encode("utf-8")),
        "error": err,
    }
    if status == 200 and html:
        p = MetaParser()
        try:
            p.feed(html)
        except Exception:
            pass
        record.update({
            "title": " ".join(p.title.split())[:140],
            "description": " ".join(p.description.split())[:220],
            "h1": " ".join(" ".join(p.h1).split())[:120],
            "h2Count": p.h2_count,
            "h3Count": p.h3_count,
            "canonical": p.canonical,
            "viewport": p.viewport,
            "robotsMeta": p.robots_meta,
            "lang": p.lang,
            "dir": p.dir,
            "hreflangCount": len(set(p.hreflangs)),
            "hreflangs": sorted(set(p.hreflangs))[:25],
            "jsonLdTypes": sorted(set(p.jsonld_types)),
            "scriptCount": p.script_count,
            "adsScriptDetected": p.has_ads_hint,
            "internalLinkCount": len(p.internal_links),
        })
    # Check robots.txt and sitemap count lightly.
    origin = "/".join(url.split("/")[:3])
    rs, rtxt, _, _, _ = fetch_url(origin + "/robots.txt", timeout=6, max_bytes=30_000)
    record["robotsStatus"] = rs
    sitemap_urls = re.findall(r"(?im)^sitemap:\s*(\S+)", rtxt or "")
    record["sitemaps"] = sitemap_urls[:3]
    if sitemap_urls:
        ss, stxt, _, _, _ = fetch_url(sitemap_urls[0], timeout=7, max_bytes=200_000)
        record["sitemapStatus"] = ss
        record["sitemapLocCountSample"] = len(re.findall(r"<loc>", stxt or ""))
    return record


def main():
    out_dir = Path("docs/evidence/v5")
    out_dir.mkdir(parents=True, exist_ok=True)
    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as ex:
        results = list(ex.map(audit_one, COMPETITORS))
    payload = {
        "observedAt": datetime.now(timezone.utc).isoformat(),
        "totalAudited": len(results),
        "accessible200": sum(1 for r in results if r["httpStatus"] == 200),
        "blockedOrError": sum(1 for r in results if r["httpStatus"] != 200),
        "note": "Read-only public HTTP observations. Blocked/403/429/timeout sites are recorded honestly without bot bypass.",
        "competitors": results,
    }
    out_path = out_dir / "competitor-audit-v5.json"
    out_path.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Audited {len(results)} competitors: {payload['accessible200']} returned 200, {payload['blockedOrError']} blocked/error -> {out_path}")


if __name__ == "__main__":
    main()
