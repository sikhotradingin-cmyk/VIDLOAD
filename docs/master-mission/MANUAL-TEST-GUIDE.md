# Manual test guide — VIDLOAD.IN Local MVP

Use this checklist while the local stack is running at **`http://localhost:3000`**.

## Test 1 — Verify original sample (full local pipeline)

1. Open **`http://localhost:3000`**.
2. Confirm the engine badge in the top-right of the card displays **`Cobalt 11.x online`**.
3. Click **`Use VIDLOAD sample →`**.
4. Confirm the URL fills with `https://media.vidload.test/media/original.mp4`, the permission checkbox is checked, and the label reads **`Original test media · Sample`**.
5. Click **`Check media ↗`**.
6. Confirm the preview thumbnail **and** native HTML5 `<video controls>` player appear (no autoplay with sound).
7. Click Play on the video player — verify 2-second clip playback and seek bar.
8. Click **`Download MP4 ↓`** — verify `vidload-original.mp4` downloads to your Downloads folder and plays cleanly.

## Test 2 — Verify an authorized Instagram Reel (MANDATORY LIVE GATE)

1. Copy a URL for an **original or authorized public Instagram Reel** you have permission to save (e.g., `https://www.instagram.com/reel/<id>/`).
2. Paste it into the **Media URL** input (or click **Paste**).
3. Confirm platform detection shows **`Instagram · Reel`**.
4. Choose preferred quality (`Original / Best` or `Up to 1080p`) and mode (`Video + Audio`).
5. Check **`I have permission to save this media.`**
6. Click **`Check media ↗`**.
7. Verify what happens:
   - **If resolved:** confirm genuine video preview plays with audio/controls, download the file, verify it opens and plays locally with expected duration/resolution, and share any non-sensitive observations (success/error, file size, format, approximate speed) — **never share private tokens or signed URLs**.
   - **If blocked/unavailable:** note the exact user-facing error message (e.g., private/login required, unavailable, rate-limited, or upstream error).

## Test 3 — Optional authorized platform checks

Repeat Test 2 individually with authorized URLs for:
- Instagram post / photo / carousel (`/p/<id>/`) — verify multi-item picker chips if multiple items are returned.
- Facebook video / Reel (`/watch/?v=<id>`, `/reel/<id>/`, `fb.watch/<id>`).
- Snapchat Spotlight / Public Story (`/spotlight/<id>`, `story.snapchat.com/s/<id>`).

## Test 4 — Error handling & recovery

- Paste `not-a-url` or `https://example.com/video` → confirm clear rejection without losing the input.
- Submit without checking the permission box → confirm **Check media** stays disabled.
- Check YouTube URL → confirm honest unavailable message pointing to YouTube Studio / Google Takeout.
- Resize browser window to mobile width (~412px) → confirm no horizontal scroll and touch-friendly buttons.
- Visit `/about/`, `/contact/`, `/privacy/`, `/terms/`, `/copyright/`, `/youtube-creator-download-guide/` → confirm pages load cleanly.
- Visit `/instagram/video/` → confirm **404** (unfinished landing route remains unpublished).
