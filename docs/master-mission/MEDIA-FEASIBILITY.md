# Media feasibility

## Part 2A current gate — 2026-12-18 UTC

**BLOCKED.** Fresh original-lockfile baseline passed 69 tests/15 local POC/8 browser checks and build/audit. Owner confirmed no Meta app or professional test account. Zero live authenticated social requests/downloads. The credential-gated Instagram owner lab is prepared but absent from public routes; its actual invocation returned OWNER_CONFIGURATION_MISSING and exit 2. Successful future lab bytes would still require permission/browser/live-failure/quota review before readiness. See LIVE-INTEGRATION-EVIDENCE.md and PLATFORM-INTEGRATION-RESEARCH.md.

Current primary IG Media documentation omits media_url for protected/licensed-audio/download-disabled media, even some owner assets; media_product_type is Facebook-Login-only. Never reconstruct an omitted URL or mix scope families. Current Page Videos documentation disallows reading; Facebook cannot be implemented from its publishing examples. Content Library has research story-highlight data, but no appropriate commercial Highlights path for VIDLOAD was established. API/URL expiration and social success/cost remain unmeasured. No qualified commercial provider found; no utility-product pivot/Part 2B implementation occurred.

The following original-media section is historical Part 1 evidence, preserved at Git checkpoint 7a352ff4c47612ada6a6ae0da8d91d70f7a0f7d6. Fresh regression measurements are in docs/evidence/part-02/baseline-poc.json; fixture measurements do not establish social capabilities.

## Verified local result

The critical authorized-original-media gate passed: a real MP4 was generated from color + sine sources, retrieved over HTTP, sniffed as MP4, previewed through an original PNG, and downloaded with source byte equality and SHA-256 verification. WAV and PNG retrieval/download also pass integration tests. No third-party media, social credentials or social content was used.

Sample: 640×360, 24 fps, 2 seconds, H.264/AAC MP4, 22,357 bytes. SHA-256: `316be5b12a77d329315a4996217b7830a81b30c76916b2e6fa088ea8f086324a`. Provenance and other file hashes: tests/fixtures/media/manifest.json. Metadata title/rights are a local registered catalog grant; MIME and byte length are read from actual media. Dimensions/duration are generation parameters, not a general MP4 metadata parser.

Evidence: docs/evidence/poc-results.json (15/15 scenarios), Vitest integration/security tests, and desktop/mobile browser evidence. First measured uncached resolve 18.17 ms; actual download 17.72 ms; duplicate normalized resolve 0.22 ms with zero additional source bytes; timeout 608.43 ms. Single-run process wall time 681.64 ms, CPU user 109,000 μs/system 31,000 μs, RSS 76,439,552 →82,485,248 bytes. These are loopback samples, not peak memory, internet latency, performance guarantees or capacity measurements.

| Scenario | Result | Evidence interpretation |
| --- | --- | --- |
| Valid MP4 | Resolve/preview/direct signed download passes | Actual original file over HTTP |
| Invalid URL | INVALID_URL | Actual validation |
| Unsupported platform | UNSUPPORTED_PLATFORM | Actual allowlist |
| Expired | EXPIRED_MEDIA, HTTP 410 | Local simulated upstream state |
| Private/restricted | RESTRICTED_MEDIA, HTTP 403 | Local simulated upstream state; no private social content accessed |
| Redirect | Allowed relative redirect succeeds | Local simulated redirect to actual original file |
| Unavailable | UNAVAILABLE_MEDIA, HTTP 404 | Local simulated upstream state |
| Oversized | RESOURCE_TOO_LARGE | Announced size and unannounced chunked limits tested |
| Malicious URL/redirect | UNSAFE_DESTINATION | Numeric/private target and cross-origin redirect rejected before access |
| Provider timeout | PROVIDER_TIMEOUT | Local delayed endpoint; 600 ms total source budget |
| Duplicate | Cache hit; 10 concurrent requests collapse to one read | Local bounded metadata cache |
| Missing permission/unregistered asset | PERMISSION_REQUIRED | No source access granted |
| Instagram/Facebook/YouTube | INTEGRATION_BLOCKED | Actual fail-closed responses; no live API tests |

Additional tests: incorrect magic/MIME, redirect loops, expired/tampered signatures, unsupported social paths, protocol/userinfo/port rejection, private IPv4/IPv6/mapped IPs, DNS localhost block, strict API bodies, rate limiting and spoofed forwarding headers.

## Platform findings and blockers

Meta's Instagram Login integration is for professional account workflows. Its documented basic permission includes `instagram_business_basic`; the newer login route does not require a linked Facebook Page. The Facebook Login route has different Page/account requirements. These must not be conflated. Exact eligible read endpoints, access levels, review status, current API version and token scopes must be verified in an owner-controlled Meta app. [Meta changelog](https://developers.facebook.com/docs/instagram/platform/instagram-api/changelog/), [Meta-maintained API collection](https://www.postman.com/meta/instagram/documentation/6yqw8pt/instagram-api).

Facebook Video documentation exposes token/permission concepts and a source field, but the fetched reference includes a removed-feature notice and an old API version. It is evidence of an integration area, not proof of a currently permitted general downloader. Require current Page/reel docs, app eligibility, asset-level grants and a live account test. [Fetched reference](https://developers.facebook.com/docs/graph-api/reference/video/).

YouTube Data API metadata does not grant media-download rights. Platform developer policies restrict downloading/storing audiovisual content without prior written approval, and restrict separating audio/video. Creator export guidance can use Studio or Takeout; an upload-processing tool may process a user-provided authorized local file. [Developer policies](https://developers.google.com/youtube/terms/developer-policies), [official creator exports](https://support.google.com/youtube/answer/56100).

No appropriate official Highlights download integration was verified. Stories eligibility is still untested. Private/DRM/access-controlled and expired social material are unsupported; never turn a failure into a bypass attempt. Installing an extraction library would not solve permission, access stability, quota or commercial eligibility.

## Direct delivery verdict

Verified for the owner-controlled local sample: signing, expiry, attachment filename, preview, byte match, and browser download. No live social/CDN URL, redirect/CORS contract, internet throughput or provider SLA has been validated. R2/queues/workers are designed only. Production must not proxy everything through AWS, nor redirect users to unchecked provider destinations. Revalidate grants and signed URL expiry; do not cache cross-account private media.

Feasibility verdict: original-media utilities have a credible local path. Arbitrary anonymous multi-platform social downloading remains unproven and unapproved. Part 2 can start with authorized uploads/official creator guidance after owner instruction, while credentialed Meta validation proceeds as a separate gate.
