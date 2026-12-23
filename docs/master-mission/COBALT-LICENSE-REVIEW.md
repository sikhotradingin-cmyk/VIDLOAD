# Cobalt license review — AGPL-3.0 obligations

Reviewed 2026-12-19 UTC. This is an engineering review, **not** formal legal advice. Obtain qualified legal counsel before public or commercial deployment.

## 1. License identified

- **Upstream project:** [imputnet/cobalt](https://github.com/imputnet/cobalt)
- **License:** **GNU Affero General Public License v3.0 (AGPL-3.0)**
- **Source license text:** `https://github.com/imputnet/cobalt/blob/main/LICENSE`
- **Container image used:** unmodified official `ghcr.io/imputnet/cobalt@sha256:28540f81d2cffbd9d089c08438e39a7689a7cee7e9a5b0f60de93a22d19f5dbe`

## 2. How VIDLOAD uses Cobalt in local MVP

- Runs as an **unmodified, separate container service** (`vidload-cobalt`) over loopback HTTP (`127.0.0.1:9000`).
- VIDLOAD's own TypeScript codebase communicates solely through Cobalt's documented JSON HTTP API (`GET /`, `POST /`, `GET /tunnel`).
- No Cobalt source files were copied, vendored, or modified inside VIDLOAD's repository.
- Attribution and AGPL-3.0 notice are displayed in `apps/web/app/terms/page.tsx` with a direct link to the upstream repository.

## 3. Obligations to review before public launch

1. **Section 13 (Network Interaction):** Under AGPL-3.0, if you modify Cobalt and allow users to interact with it over a computer network, you must prominently offer those users access to the Corresponding Source of the modified version. Even for an unmodified container, provide clear attribution and a link to the exact upstream source/version.
2. **Exact version tracking:** Keep the pinned SHA-256 digest and corresponding upstream source commit recorded in `COBALT-RESEARCH.md` and `docker-compose.cobalt.yml`.
3. **Separate boundary vs derivative work:** Confirm with legal counsel whether wrapping Cobalt as a networked internal backend for a proprietary commercial frontend triggers any additional disclosure expectations in your jurisdiction.
4. **Third-party rights remain separate:** AGPL-3.0 covers only Cobalt software rights. It grants **zero** copyright or platform-terms permission to download or redistribute third-party social media content.
