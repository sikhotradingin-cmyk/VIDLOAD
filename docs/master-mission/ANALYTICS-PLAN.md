# Analytics/observability design — disabled in Part 1

No GA4 tag, search verification token, ad SDK or remote event collector is installed. Later use GA4 for consented product events, Search Console/Bing for search visibility, privacy-preserving field vitals and service metrics for operations. Owner credentials/consent policy are production prerequisites.

| Event | Meaning / safe fields | Important limit |
| --- | --- | --- |
| tool_view | Published tool ID, locale | No URL query payload |
| link_paste | Clipboard/manual action, tool ID | Never pasted text |
| platform_detected | Allowlisted platform enum | No account/shortcode |
| resolve_start | Tool, adapter enum, random ephemeral request ID | Do not transmit source URL |
| resolve_success | Platform, format enum, duration/size buckets, cache flag | No title, thumbnail, bearer URL or tokens |
| resolve_failed | Allowlisted error code, duration bucket | No raw provider error |
| download_start | Link action/issued transfer start, method enum | Click does not prove download |
| download_complete | Only actual observable completed transfer | Cross-origin browser delivery cannot prove saved-to-disk completion; do not emit for a click or response grant |
| language_change | From/to reviewed locale | No private result state |

Service metrics: attempted/allowed/rejected resolutions, provider success/failure by safe code, timeouts, queue depth, processing duration/bytes, memory/CPU, billed provider units, storage/egress estimates, spend caps and cost per observed successful service operation. Distinguish resolution success, upstream transfer finish and user download completion. Organic landing conversions use published page IDs/aggregated acquisition data; scrub query/referrer fields at collector and proxy boundaries. Honor applicable consent/deletion rules after reviewed jurisdictional requirements.
