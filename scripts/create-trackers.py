"""Create the Part 1 research templates. Do not re-run over later measured tracker data."""
import csv
from pathlib import Path
root = Path('docs/master-mission'); root.mkdir(parents=True,exist_ok=True)
def save(name, headers, rows):
    path = root/name
    if path.exists(): raise RuntimeError('Preserve existing tracker: '+str(path))
    with path.open('w',newline='',encoding='utf-8') as f:
        writer=csv.writer(f); writer.writerow(headers); writer.writerows(rows)

keywords = [
 ('download video instagram',20400000,'instagram-video','/instagram/video/','authorized-media-action'),
 ('instagram video download',11100000,'instagram-video','/instagram/video/','authorized-media-action'),
 ('instagram story download',11100000,'instagram-story','/instagram/stories/','authorized-story-action'),
 ('story saver',7480000,'instagram-story','/instagram/stories/','ambiguous-story-action'),
 ('instagram reels download',4090000,'instagram-reels','/instagram/reels/','authorized-reels-action'),
 ('instagram video downloader',2240000,'instagram-video','/instagram/video/','authorized-media-action'),
 ('facebook video download',2240000,'facebook-video','/facebook/video/','authorized-media-action')]
save('KEYWORD-MASTER.csv',['keyword','language','country','cluster','intent','estimated_volume','volume_month','volume_source','independently_validated','proposed_url','publication_state','cannibalization_note'],
 [[k,'en','IN',cluster,intent,v,'2026-11','Owner-provided third-party historical estimate','false',url,'BLOCKED','Merge variants into the same intent URL; do not sum as unique demand'] for k,v,cluster,url,intent in keywords] +
 [[k,'en','',cluster,intent,'','','Unvalidated taxonomy seed','false',url,'PLANNED','Validate distinct usefulness before publication'] for k,cluster,intent,url in [
 ('download my YouTube videos','youtube-creator-export','official-export-guide','/youtube/creator-download-guide/'),
 ('video compressor','video-compression','owned-file-processing','/tools/video-compressor/'),
 ('convert video to mp4','video-conversion','owned-file-processing','/tools/video-converter/'),
 ('instagram carousel backup','instagram-carousel','authorized-collection','/instagram/carousel/'),
 ('instagram photo download','instagram-photos','authorized-image','/instagram/photos/'),
 ('facebook reels download','facebook-reels','authorized-reels-action','/facebook/reels/')]])
save('KEYWORD-URL-MAP.csv',['cluster','primary_url','page_type','primary_intent','related_variants','capability_gate','index_status','next_validation'],[
 ['instagram-video','/instagram/video/','tool','Authorized video action','download video instagram;instagram video download;instagram video downloader','Official account integration proof','UNPUBLISHED','Validate rights and search intent'],
 ['instagram-story','/instagram/stories/','tool','Authorized active story','instagram story download;story saver','Eligible story API and expiry tests','UNPUBLISHED','Check ambiguous story saver intent'],
 ['instagram-reels','/instagram/reels/','tool','Authorized reel','instagram reels download','Official account integration proof','UNPUBLISHED','Validate distinctive page usefulness'],
 ['facebook-video','/facebook/video/','tool','Authorized Facebook video','facebook video download','Current Graph read/delivery proof','UNPUBLISHED','Verify current endpoint/scopes'],
 ['youtube-creator-export','/youtube/creator-download-guide/','guide','Export own uploads','download my YouTube videos','Reviewed Studio/Takeout guidance','UNPUBLISHED','Write original guide in Part 2'],
 ['video-compression','/tools/video-compressor/','utility','Compress owned file','video compressor','Isolated tested processor','UNPUBLISHED','Benchmark quality/size/compute'],
 ['video-conversion','/tools/video-converter/','utility','Convert owned file','convert video to mp4','Isolated tested processor','UNPUBLISHED','Define supported codecs/limits']])
countries=[('IN','India','en;hi'),('US','United States','en'),('GB','United Kingdom','en'),('CA','Canada','en;fr'),('AU','Australia','en'),('ID','Indonesia','id'),('BR','Brazil','pt-BR'),('MX','Mexico','es'),('DE','Germany','de'),('FR','France','fr'),('ES','Spain','es'),('SA','Saudi Arabia','ar'),('AE','United Arab Emirates','ar;en')]
save('COUNTRY-TRACKER.csv',['country_code','country','candidate_languages','demand_validated','gsc_impressions','gsc_clicks','rank_source','observed_month','status'],[[c,n,l,'false','','','','','NOT_MEASURED'] for c,n,l in countries])
save('BACKLINK-TRACKER.csv',['prospect_domain','source_url','target_url','country','relevance','evidence_date','contact_authorized','outreach_status','link_type','observed_live_date','notes'],[])
save('INDEXING-TRACKER.csv',['url','locale','publication_state','expected_http_status','index_directive','sitemap_included','gsc_status','bing_status','last_checked_utc','notes'],[
 ['https://vidload.in/','en','LOCAL_SCAFFOLD',200,'noindex','false','','','','Local only; live domain not deployed or checked'],
 ['https://vidload.in/instagram/video/','en','BLOCKED',404,'unpublished','false','','','','Expected local status; not a live domain claim'],
 ['https://vidload.in/youtube/creator-download-guide/','en','PLANNED',404,'unpublished','false','','','','Write only after Part 2 instruction']])
save('AI-VISIBILITY-TRACKER.csv',['engine','prompt','language','country','checked_utc','brand_mentioned','cited_url','answer_evidence','method','status'],[[e,'Which tools can process videos I own?','en','','','','','','','NOT_MEASURED'] for e in ['ChatGPT Search','Gemini','Perplexity','Microsoft Copilot','Google AI features']])
print('Created six CSV research/tracking templates; no measured rankings or traffic invented.')
