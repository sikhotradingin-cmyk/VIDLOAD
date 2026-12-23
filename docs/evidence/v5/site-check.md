# Technical check: 127.0.0.1:3001

Run: 2026-12-24 00:44 India Standard Time. Read-only.

## Host variants

| Start URL | Chain | Final status |
| --- | --- | --- |
| http://127.0.0.1:3001/ | http://127.0.0.1:3001/ (200) | 200 |
| http://www.127.0.0.1:3001/ | http://www.127.0.0.1:3001/ (<urlopen error [Errno 11001] getaddrinfo failed>) | no response |
| https://127.0.0.1:3001/ | https://127.0.0.1:3001/ (<urlopen error [SSL: WRONG_VERSION_NUMBER] wrong version number (_ssl.c:1082)>) | no response |
| https://www.127.0.0.1:3001/ | https://www.127.0.0.1:3001/ (<urlopen error [Errno 11001] getaddrinfo failed>) | no response |

Variants with no 200 at the end: http://www.127.0.0.1:3001/, https://127.0.0.1:3001/, https://www.127.0.0.1:3001/. If they fail to connect, first rule out the network running this script, then check DNS and ports 80/443; visitors and crawlers who type them get nothing. They should 301 to the canonical host.

## robots.txt

Status 200, 27 bytes (under 500 KiB). Groups: 1. Sitemap lines: 0.

### Crawler policy from robots.txt

| Crawler | Purpose | Applies | / |
| --- | --- | --- | --- |
| Googlebot | Google Search incl. AI Overviews/AI Mode | * group | BLOCKED |
| Google-Extended | Gemini training/grounding outside Search (token only) | * group | BLOCKED |
| bingbot | Bing, Copilot | * group | BLOCKED |
| OAI-SearchBot | ChatGPT search | * group | BLOCKED |
| ChatGPT-User | ChatGPT user fetches | * group | BLOCKED |
| GPTBot | OpenAI training | * group | BLOCKED |
| Claude-SearchBot | Claude search index | * group | BLOCKED |
| Claude-User | Claude user fetches | * group | BLOCKED |
| ClaudeBot | Anthropic training | * group | BLOCKED |
| PerplexityBot | Perplexity index | * group | BLOCKED |
| Perplexity-User | Perplexity user fetches | * group | BLOCKED |
| Applebot | Siri, Spotlight | * group | BLOCKED |
| Applebot-Extended | Apple training (token only) | * group | BLOCKED |
| CCBot | Common Crawl | * group | BLOCKED |

## Sitemaps

Checked: http://127.0.0.1:3001/sitemap.xml, http://127.0.0.1:3001/sitemap_index.xml. URLs found: 0.
No `Sitemap:` line in robots.txt: add one.
- http://127.0.0.1:3001/sitemap_index.xml: status 404

## Responses by user agent (spoofed, from this machine)

URL: http://127.0.0.1:3001/

| User agent | Status |
| --- | --- |
| Browser | 200 |
| Googlebot | 200 |
| bingbot | 200 |
| OAI-SearchBot | 200 |
| ChatGPT-User | 200 |
| GPTBot | 200 |
| Claude-SearchBot | 200 |
| Claude-User | 200 |
| ClaudeBot | 200 |
| PerplexityBot | 200 |
| Perplexity-User | 200 |
| Applebot | 200 |
| CCBot | 200 |

## Other

- HSTS header: missing
- Home X-Robots-Tag: noindex, nofollow
- /llms.txt: 200 (optional; Google Search ignores it)
- Random missing URL returns: 308 (**soft 404 risk**: should be 404 or 410)
