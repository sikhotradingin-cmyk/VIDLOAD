'use client';
import { useEffect, useState } from 'react';
import type { MediaResult } from '@vidload/shared';
const sample = 'https://media.vidload.test/media/original.mp4';
function identify(value: string) {
  try { const host = new URL(value).hostname;
    return host === 'media.vidload.test' ? 'Original test media' : ['instagram.com', 'www.instagram.com', 'm.instagram.com'].includes(host) ? 'Instagram' : ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be'].includes(host) ? 'YouTube' : ['facebook.com', 'www.facebook.com', 'm.facebook.com', 'fb.watch'].includes(host) ? 'Facebook' : ['snapchat.com', 'www.snapchat.com', 'story.snapchat.com'].includes(host) ? 'Snapchat' : 'Unsupported source';
  } catch { return value ? 'Enter a complete URL' : 'Waiting for a link'; }
}
export default function MediaTool() {
  const [url, setUrl] = useState(''); const [permission, setPermission] = useState(false);
  const [busy, setBusy] = useState(false); const [error, setError] = useState(''); const [result, setResult] = useState<MediaResult>();
  const [now, setNow] = useState(0);
  useEffect(() => { if (!result) return; setNow(Date.now()); const timer = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(timer); }, [result]);
  const secondsLeft = result ? Math.max(0, Math.ceil((Date.parse(result.formats[0].expiresAt) - now) / 1000)) : 0;
  function change(value: string) { setUrl(value); setResult(undefined); setError(''); }
  async function submit(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setError(''); setResult(undefined);
    try {
      const response = await fetch('/api/v1/resolve/', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url, permissionConfirmed: permission }), signal: AbortSignal.timeout(10000) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error?.message ?? 'This media could not be resolved.');
      setResult(data);
    } catch (e) { setError(e instanceof Error ? e.message : 'The local service is unavailable.'); }
    finally { setBusy(false); }
  }
  async function paste() { try { change(await navigator.clipboard.readText()); } catch { setError('Clipboard access is unavailable. Paste into the field with your keyboard.'); } }
  return <div className="tool-card"><div className="tool-top"><span className="source-label"><span className="status-dot"/>{identify(url)}</span><span>Permission-aware by design</span></div><form onSubmit={submit}>
    <label className="input-label" htmlFor="media-url">Media URL</label><div className="url-row"><input id="media-url" name="url" type="url" value={url} onChange={e => change(e.target.value)} placeholder="Paste your media link here" autoComplete="off" spellCheck={false} required disabled={busy}/><button className="paste-button" type="button" onClick={paste} disabled={busy}>Paste</button><button className="clear-button" aria-label="Clear URL" type="button" onClick={() => change('')} disabled={!url || busy}>×</button></div>
    <div className="tool-bottom"><label className="permission"><input type="checkbox" checked={permission} onChange={e => setPermission(e.target.checked)} disabled={busy}/>I have permission to save this media.</label><button className="primary" type="submit" disabled={!url || !permission || busy}>{busy ? 'Checking media…' : 'Check media'}<span aria-hidden="true">↗</span></button></div>
  </form><div className="sample-line"><span>Try it with something original.</span><button type="button" onClick={() => { change(sample); setPermission(true); }} disabled={busy}>Use VIDLOAD sample <span aria-hidden="true">→</span></button></div>
    <div aria-live="polite" aria-busy={busy}>{busy && <p className="message">Checking permission and available formats…</p>}{error && <p className="message error" role="alert">{error}</p>}{result && <section className="result" aria-label="Media result"><img src={result.previewUrl} alt="Preview of the original green VIDLOAD test video" width="160" height="90"/><div><strong>{result.title}</strong><p>Original local sample · {result.formats[0].mime} · {(result.formats[0].bytes / 1024).toFixed(1)} KB</p><p>{result.cacheHit ? 'Cached metadata' : 'Source checked'} · {result.measurements.resolveMs} ms</p><p aria-live="off">{secondsLeft > 0 ? `Link expires in ${secondsLeft} seconds` : 'Link expired. Check media again for a new link.'}</p>{secondsLeft > 0 && <a className="download" href={result.formats[0].downloadUrl} download rel="noreferrer">Download {result.formats[0].extension.toUpperCase()} <span aria-hidden="true">↓</span></a>}</div></section>}</div>
  </div>;
}
