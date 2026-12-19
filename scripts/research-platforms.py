"""Read-only primary-document provenance, not live platform or provider testing."""
import concurrent.futures, datetime, hashlib, json, re, urllib.request, urllib.error
from pathlib import Path
URLS=[
 'https://developers.facebook.com/documentation/instagram-platform/create-an-instagram-app',
 'https://developers.facebook.com/docs/instagram-platform/instagram-api-with-instagram-login/get-started/',
 'https://developers.facebook.com/docs/instagram-platform/instagram-api-with-instagram-login/business-login/',
 'https://developers.facebook.com/docs/instagram-platform/reference/instagram-media/',
 'https://developers.facebook.com/docs/instagram-platform/instagram-graph-api/reference/ig-user/stories',
 'https://developers.facebook.com/docs/graph-api/reference/page/videos/',
 'https://developers.facebook.com/docs/graph-api/reference/video/',
 'https://developers.facebook.com/docs/video-api/guides/reels-publishing/',
 'https://developers.facebook.com/docs/graph-api/overview/rate-limiting/',
 'https://developers.facebook.com/documentation/meta-content-library',
 'https://developers.facebook.com/documentation/meta-content-library/changelog',
 'https://developers.facebook.com/terms/',
 'https://developers.google.com/youtube/v3/docs/videos/list',
 'https://developers.google.com/youtube/v3/determine_quota_cost',
 'https://developers.google.com/youtube/terms/developer-policies',
 'https://support.google.com/youtube/answer/56100',
 'https://fastdl.app/api', 'https://fastdl.app/mcp',
 'https://fastdl.app/privacy-policy', 'https://fastdl.app/terms-and-conditions',
 'https://apify.com/pricing','https://apify.com/apify/instagram-scraper/pricing',
 'https://docs.apify.com/account/limits','https://docs.apify.com/api/v2',
 'https://docs.apify.com/security/architecture','https://docs.apify.com/legal/general-terms-and-conditions',
 'https://docs.apify.com/legal/acceptable-use-policy','https://docs.apify.com/actors/monetize/pay-per-event',
 'https://brightdata.com/products/web-scraper/instagram','https://brightdata.com/license',
 'https://docs.brightdata.com/datasets/scrapers/scrapers-library/overview',
 'https://developers.cloudflare.com/r2/pricing/','https://aws.amazon.com/ec2/pricing/on-demand/',
 'https://docs.aws.amazon.com/solutions/latest/prebid-server-deployment-on-aws/cost1.html',
 'https://ffmpeg.org/download.html','https://ffmpeg.org/security.html']
def fetch(url):
    try:
        with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'VIDLOAD-Public-Research/2.0'}),timeout=12) as r:
            body=r.read(2_000_001)
            return {'url':url,'final_url':r.url,'status':r.status,'bytes_read':len(body),'truncated':len(body)>2_000_000,'sha256_of_received_body':hashlib.sha256(body).hexdigest(),'content_type':r.headers.get('Content-Type'),'not_live_integration':True}
    except urllib.error.HTTPError as e:return {'url':url,'status':e.code,'availability':'HTTP error; no challenge or access control bypass attempted'}
    except Exception as e:return {'url':url,'status':None,'availability':type(e).__name__}
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool: rows=list(pool.map(fetch,URLS))
out={'observed_at_utc':datetime.datetime.now(datetime.timezone.utc).isoformat(),'method':'Public official documentation read-only HTTP. No login, signup, paid trial, provider API or media request. Content bodies are not copied into the repository; notes cite each source. A 200 can be a shell, so assertions require readable substantive text.','sources':rows}
Path('docs/evidence/part-02').mkdir(parents=True,exist_ok=True)
Path('docs/evidence/part-02/source-provenance.json').write_text(json.dumps(out,indent=2)+'\n',encoding='utf8')
print(json.dumps({'sources':len(rows),'http_200':sum(x.get('status')==200 for x in rows),'unavailable':sum(x.get('status')!=200 for x in rows)}))
