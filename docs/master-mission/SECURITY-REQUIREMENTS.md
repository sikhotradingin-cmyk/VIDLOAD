# Security and privacy review

## Mission V2.1 additions — Snapchat boundaries & provider registry (2026-12-19)

- **Snapchat URL validation:** `parseSource` accepts only exact HTTPS hosts `snapchat.com`, `www.snapchat.com`, and `story.snapchat.com` with strict Spotlight (`/spotlight/{id}`, `/@{username}/spotlight/{id}`) and Public Story share (`/s/{id}`, `/p/{id}`) patterns. Non-media routes (`/add/`, `/settings`), lookalike domains (`snapchat.com.evil.example`), credentials, custom ports, backslashes, control characters, and private/local IPs are rejected before any provider dispatch.
- **No private/unauthorized Snap access:** Login Kit is explicitly documented as identity-only (no media access). Private Snaps, private Stories, chats, disappearing content, and "My Eyes Only" remain permanently unsupported. Public Profile API requires explicit Snap allowlist approval (`business.snapchat.com`), OAuth state/PKCE, server-side token handling, and minimum scope (`snapchat-profile-api`).
- **Fail-closed provider registry:** `instagram`, `facebook`, `snapchat`, and `youtube` all fail closed with `INTEGRATION_BLOCKED` (HTTP 422) and perform zero outbound network calls or fixture reads. Provider health checks explicitly report `verified: false` until live authorized tests pass.
- **FFmpeg binary restriction retained:** Bundled `ffmpeg-static` 5.3.0 (FFmpeg 6.1.1) remains strictly prohibited for downloaded or user-submitted media. Official maintained Windows builds (e.g., Gyan.dev linked from `ffmpeg.org/download.html`, release 9.1+) must be downloaded, publisher SHA-256 verified (`Get-FileHash -Algorithm SHA256`), and pinned via `VIDLOAD_FFPROBE_PATH` / `VIDLOAD_FFPROBE_SHA256` before live owner-lab probing or Part 2B upload processing.
- **Console login safety:** Browser checks paused cleanly at the Meta login page (`business.facebook.com/business/loginpage`) without soliciting passwords, OTPs, or bypassing anti-bot checks.

## Part 2A additions and limits

Owner confirmed no Meta setup is ready. Public social resolution stays blocked; no upload endpoints or real-user processing are enabled. The current development FFmpeg remains prohibited for uploads; source/security/provenance research was refreshed, but replacement/isolated worker implementation is deferred behind the 2A gate. No claim of a completed hardened worker.

Credential-gated lab: ignored .env.local only, no NEXT_PUBLIC_ secrets, no CLI token arguments, exact Graph host/resource/version, minimum IG-Login scope attestation, account/media owner match, restricted/missing media_url refusal, max 64 KB JSON/20 MB original media, deadlines, zero redirects/automatic retries and exact reviewed CDN hosts. Bounded transport authorization stays on its original origin; CDN delivery never receives Graph credentials. Error bodies are mapped to safe codes without upstream messages. Tests include simulated echoed-token redaction and actual local authenticated HTTP/error/blocked-redirect behavior. They are not live platform tests.

Lab binary path/digest/version checks require a reviewed maintained ffprobe, single-thread/deadline/buffer/format/dimension/duration bounds and explicit owner rights/terms confirmation. A private generated temporary path is cleaned by exact known filename and empty-directory removal; raw responses/media/IDs/URLs/tokens are not retained in evidence. A publisher-checksum comparison still needs independent provenance review. The lab is for trusted original owner assets, not general uploads; max_alloc is an allocation bound, not a total memory/CPU sandbox. Full process/container isolation and malicious-upload/cleanup tests remain required for 2B.

Scope verification is currently an operator dashboard attestation, not a token-introspection proof. Even future bytes return REVIEW_REQUIRED. No automatic readiness promotion, public OAuth callback, secret store, token persistence, paid provider fallback or deployment was added. No real secrets were available/committed. Do not treat a lab exit 2 as an error to bypass.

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
