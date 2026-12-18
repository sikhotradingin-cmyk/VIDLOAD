# Product requirements — Part 1 baseline

## Product and journey

VIDLOAD is a mobile-first media utility for India and international users. A person pastes a URL, sees the detected platform, confirms rights where appropriate, receives a backend permission decision, sees permitted metadata/preview/formats, and saves through a permitted delivery method. A consent checkbox is an additional acknowledgement; it does not grant platform API or copyright permission.

The local build implements that journey for a registered catalog of original project media. It must never imply that recognized social URLs are integrated. Unsupported, restricted, expired, oversized, malicious, missing, or timed-out resources return clear structured errors without stack traces.

## Capability scope

| Category | Intended features | Gate before implementation/publication |
| --- | --- | --- |
| Instagram | Video, reels, photos, carousels, creator backups | Official OAuth integration, professional account, approved scopes, verified ownership/usage rights; credentialed proof |
| Instagram stories | Active authorized stories | Confirm account eligibility, current API endpoint and access level; no expired/private bypass |
| Instagram highlights | Authorized collections | No verified suitable official access in Part 1; remain unsupported until evidence changes |
| Facebook | Videos, reels, authorized Page/creator media | Current Graph API endpoint and asset-specific scopes, app review and token; no arbitrary public download promise |
| YouTube | Official creator export guidance, permitted metadata/embed | Studio/Takeout links; Data API key/quota for metadata; downloading requires separate platform permission |
| Independent tools | Compress, MP4 conversion, authorized audio extraction, image conversion/optimization | User-owned uploads or explicit source grants, file limits, isolated FFmpeg, cleanup and meaningful tests in Part 2 |

## Acceptance and quality

- Single prominent input, real paste/clear controls, automatic source label, permission state, processing feedback, verified result links, explicit expiry, accessible labels/focus and responsive layout.
- No social passwords, fake download controls, deceptive ads/redirects, popups, fabricated counters, or unsupported landing pages. Ads and analytics stay disabled in Part 1.
- Public useful content should be statically/server rendered. Preserve stable routes and locale mapping. Do not index transient results or URL submissions.
- Target field p75 LCP ≤2.5 s, INP ≤200 ms, CLS ≤0.1, measured later by device/country. Local tests do not establish field performance.
- Security: exact host allowlists, pinned DNS, redirect revalidation, restricted network/size/time bounds, source permission checks, bounded cache, rate limiting, redacted errors and logs. Processing requires resource isolation.

## Commercial and operational requirements

Minimize mandatory per-request commercial charges and AWS media transfer. Prefer authorized direct source delivery; store only temporary processed outputs where rights allow it. Keep per-provider quotas/costs, success/failure counts and durations observable without raw URLs or credentials. Persistent data, Redis and workers should be introduced only for actual product needs.

Policy/copyright review and a functioning report/contact process are release gates, not claims of legal clearance. Publisher approval is uncertain. Future ads may occupy labeled reserved areas below the tool result and between content sections with fixed dimensions, separated from media actions; never replace the download action.
