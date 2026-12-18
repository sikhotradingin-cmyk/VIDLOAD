# Security and privacy review

## Trust boundaries and implemented controls

| Threat / requirement | Part 1 control and evidence | Remaining production work |
| --- | --- | --- |
| Malformed/malicious URL | HTTPS only, ≤2048 characters, no userinfo/custom ports/backslashes/control chars, exact host and media-path rules | Per-adapter canonicalization tests; keep permitted signed query parameters only inside trusted adapters |
| SSRF/private networks | ipaddr classification denies non-public ranges including mapped IPv6; all DNS answers checked, selected address pinned into socket lookup; TLS hostname retains original URL | Egress firewall, current special-address registry review, controlled DNS-rebinding integration test, independent security review |
| Unsafe redirects | At most two, each destination revalidated; no credential forwarding; arbitrary loopback/metadata endpoint rejected | Adapter-specific redirect/CDN allowlists; never trust source-returned URLs blindly |
| Fixture exception | Exact constructed loopback origin only, not user-selected; production fixture startup refused | Remove fixture provider and virtual host from production artifact; deploy no lab ports |
| Timeout / memory abuse | 600 ms total source budget includes DNS/redirect/body; 2 MB header and streamed-byte limit, compression refused | Streaming metadata probes, concurrency/connection pool limits and global request budgets |
| File confusion | MP4/WAV/PNG magic matches allowed MIME; fixed catalog filenames; no HTML delivery | Real container probing, codec/decompression/pixel/duration limits; magic is not malware scanning |
| Source permission | Explicit original catalog grant, consent rechecked before cache; every social adapter blocked | Server-verified OAuth asset ownership, revocation, scope/tenant-aware cache and permission versioning |
| Link leakage | 60-second HMAC URLs, constant-time comparison, no-store, no-referrer, noindex; UI expires download action | Key rotation/secrets manager, replay/abuse model, grant revocation, private R2 policy; signed URLs remain bearer tokens during validity |
| API abuse | Strict JSON schema with coercion/additional fields disabled, 4 KiB body cap, bounded fixed-window local rate buckets; trustProxy false | Distributed limits, Cloudflare WAF/bot controls, trusted ingress identity, connection/concurrency limits, health route exposure review |
| Error/log disclosure | No request logger; structured safe errors; no raw URLs/tokens/stacks returned | Redacted structured telemetry, sampling, retention and incident access controls |
| Temporary files/workers | Only committed generated samples exist; generation uses argument arrays and one thread | Networkless non-root worker, private tmp dir, CPU/RAM/time/disk/output caps, kill/cleanup, orphan sweeper, dangerous protocol disablement |
| Dependencies/secrets | Exact versions + lock; npm audit reports 0 known vulnerabilities; .env files ignored; no credentials needed | CI audit/SBOM, binary/container scanning, secret scanning; patched Node/FFmpeg before user inputs |
| Browser isolation | CSP, nosniff, frame deny, no-referrer, noindex, explicit labels/focus | Current local CSP allows inline scripts/styles and development eval; implement production nonce/hash policy; TLS/HSTS in Part 3 |

Public API requests are rejected for social sources before network access. The local API is not authenticated for production; loopback binding is a lab boundary, not an internet authorization design. The local direct server handles only registered filenames. The full media sample is buffered only within a strict 2 MB ceiling. This review is internal and does not certify absence of vulnerabilities.

## Privacy, reporting and commercial release gates

Collect no social passwords. OAuth secrets/tokens belong server-side in managed secret storage; use state/PKCE where the chosen platform supports/requires them. A user consent checkbox must never substitute for platform approval or copyright rights. Do not send pasted links, bearer URLs, query strings, tokens or private content to analytics. Even a plain hash of a predictable URL can be identifying; use short-lived keyed identifiers only when necessary.

Before public release, create working copyright and abuse reporting channels with owner-approved contact details; no invented address is published now. Reports should capture necessary ownership evidence privately, issue a reference ID, restrict disputed assets while investigated, record an auditable outcome, handle repeat abuse and required notices/counter-notices under reviewed applicable processes. Define reporting retention, deletion requests, provider revocation, privacy policy, terms, security incident contact and escalation. Jurisdiction-specific legal/publisher review is outstanding.

Google publisher policies and invalid-traffic guidance prohibit infringing content and ads that are confused with download/navigation controls. Eligibility has not been established; AdSense approval and revenue are not guaranteed. Do not adopt a competitor's personal-use legality claims. [Publisher policies](https://support.google.com/adsense/answer/10502938), [invalid traffic/placement guidance](https://support.google.com/adsense/answer/2660562).

No advertising SDK, analytics SDK, credentials, AWS resources, DNS records or public services were enabled. `.env.example` contains placeholders only. Before push, inspect the tracked file manifest and secret scanner results. Public fixture provenance contains no third-party user content.
