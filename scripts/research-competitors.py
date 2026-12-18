"""Read-only public audit. Stores factual HTML metadata, never proprietary page source."""
import concurrent.futures, datetime, json, time, urllib.request, urllib.error, urllib.parse, sys
sys.stdout.reconfigure(encoding='utf-8')
from html.parser import HTMLParser
from pathlib import Path
import xml.etree.ElementTree as ET

TARGETS = [
    'https://indown.io/en6', 'https://fastdl.app/en5IW',
    'https://en1.savefrom.net/15xA/download-from-instagram', 'https://fdown.net/',
    'https://saveclip.app/', 'https://sssinstagram.com/', 'https://snapinsta.app/', 'https://ssyoutube.com/',
    'https://fastdl.app/api', 'https://fastdl.app/mcp',
]
class Metadata(HTMLParser):
    def __init__(self):
        super().__init__(); self.title = ''; self.description = ''; self.canonical = []; self.hreflang = []; self.robots = []; self.headings = []; self.links = set(); self.lang = None; self.ad_markers = set(); self.active = None
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'html': self.lang = a.get('lang')
        if tag in ['title','h1','h2','h3']: self.active = [tag, '']
        if tag == 'meta':
            if a.get('name','').lower() == 'description': self.description = a.get('content','')
            if a.get('name','').lower() in ['robots','googlebot']: self.robots.append(a.get('content',''))
        if tag == 'link':
            if a.get('rel') == 'canonical': self.canonical.append(a.get('href'))
            if a.get('hreflang'): self.hreflang.append({'lang':a.get('hreflang'), 'url':a.get('href')})
        if tag == 'a' and a.get('href'): self.links.add(a['href'])
        for v in a.values():
            for marker in ['adsbygoogle', 'doubleclick', 'adsterra', 'googlesyndication']:
                if marker in str(v).lower(): self.ad_markers.add(marker)
    def handle_data(self, data):
        if self.active: self.active[1] += data
    def handle_endtag(self, tag):
        if self.active and self.active[0] == tag:
            value = ' '.join(self.active[1].split())
            if tag == 'title': self.title = value
            else: self.headings.append({'level':tag,'text':value[:160]})
            self.active = None

def fetch(url):
    start = time.monotonic()
    try:
        req = urllib.request.Request(url, headers={'User-Agent':'VIDLOAD-Public-Research/1.0', 'Accept':'text/html,application/xml,text/plain'})
        with urllib.request.urlopen(req, timeout=12) as r:
            body = r.read(2_000_001)
            data = {'url':url, 'final_url':r.url, 'status':r.status, 'content_type':r.headers.get('Content-Type'), 'x_robots_tag':r.headers.get('X-Robots-Tag'), 'bytes_read':len(body), 'truncated':len(body)>2_000_000}
            text = body[:2_000_000].decode('utf-8', errors='replace')
            if 'html' in str(data['content_type']):
                p = Metadata(); p.feed(text)
                data['metadata'] = {k:v for k,v in vars(p).items() if k in ['title','canonical','hreflang','robots','lang']}
                data['metadata']['description_characters'] = len(p.description)
                data['metadata']['heading_counts'] = {tag:sum(h['level']==tag for h in p.headings) for tag in ['h1','h2','h3']}
                data['metadata']['h1'] = [h['text'] for h in p.headings if h['level']=='h1'][:1]
                data['links'] = sorted(urllib.parse.urljoin(r.url,x) for x in p.links if not x.startswith(('javascript:','#')))
                data['ad_script_markers_not_served_ad_proof'] = sorted(p.ad_markers)
            elif 'robots.txt' in url:
                data['directives'] = [x.strip() for x in text.splitlines() if x.strip() and not x.startswith('#')][:100]
            elif 'sitemap' in url:
                try:
                    root = ET.fromstring(text)
                    locations = [e.text for e in root.iter() if e.tag.endswith('loc') and e.text]
                    data['sitemap_type'] = root.tag; data['locations_count'] = len(locations); data['location_sample'] = locations[:40]
                    data['feature_samples'] = {term:[x for x in locations if term in x][:3] for term in ['compare','api','mcp','reel','stor','video','photo']}
                except ET.ParseError: data['xml_parse'] = 'Not parseable XML'
    except urllib.error.HTTPError as e: data = {'url':url, 'status':e.code, 'availability':'HTTP error; no bypass attempted'}
    except Exception as e: data = {'url':url, 'status':None, 'availability':type(e).__name__ + ': ' + str(e)[:140]}
    data['fetch_ms'] = round((time.monotonic()-start)*1000,2)
    return data

if __name__ == '__main__':
    origins = sorted(set(urllib.parse.urlsplit(x).scheme+'://'+urllib.parse.urlsplit(x).netloc for x in TARGETS))
    urls = TARGETS + [o+p for o in origins for p in ['/robots.txt','/sitemap.xml']] + ['https://fastdl.app/hi3vQ', 'https://indown.io/hi4', 'https://en1.savefrom.net/sitemap2.xml']
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool: results = list(pool.map(fetch, urls))
    # Public lab metrics only; no credentials supplied and no commercial API called.
    psi_url = 'https://www.googleapis.com/pagespeedonline/v5/runPagespeed?strategy=mobile&url=https%3A%2F%2Ffastdl.app%2Fen5IW'
    psi = fetch(psi_url)
    report = {'observed_at_utc':datetime.datetime.now(datetime.timezone.utc).isoformat(), 'method':'Bounded public HTTP/HTML audit; no private endpoints, logins, submissions, or bot-control bypass. fetch_ms is not a Core Web Vital.', 'results':results, 'pagespeed_probe':psi}
    Path('docs/evidence').mkdir(parents=True, exist_ok=True)
    Path('docs/evidence/competitor-audit.json').write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
    for r in results: print(r['url'],r.get('status'),r.get('metadata',{}).get('title',''),r.get('locations_count',''))
    print('PSI', psi.get('status'), psi.get('availability',''))
