'use client';
import { useEffect, useState } from 'react';
import type { Locale, MediaResult, ResolveOptions } from '@vidload/shared';
import { TRANSLATIONS } from './lib/i18n';
import { trackEvent } from './lib/site-config';

const SAMPLE_URL = 'https://media.vidload.test/media/original.mp4';

type HealthSnapshot = {
  mode?: string;
  cobalt?: { configured: boolean; reachable: boolean; version?: string; servicesCount?: number };
};

function identify(value: string): { label: string; tone: 'neutral' | 'ready' | 'warn' } {
  const trimmed = value.trim();
  if (!trimmed) return { label: 'Waiting for a link', tone: 'neutral' };
  try {
    const u = new URL(trimmed);
    const host = u.hostname.toLowerCase();
    const path = u.pathname;
    if (host === 'media.vidload.test') return { label: 'Original test media · Sample', tone: 'ready' };
    if (['instagram.com', 'www.instagram.com', 'm.instagram.com'].includes(host)) {
      const type = /\/reels?\//.test(path)
        ? 'Reel'
        : /\/stories\/highlights\//.test(path)
          ? 'Highlight'
          : /\/stories\//.test(path)
            ? 'Story'
            : /\/tv\//.test(path)
              ? 'Video'
              : /\/share\//.test(path)
                ? 'Share link'
                : /\/p\//.test(path)
                  ? 'Post'
                  : 'Link';
      return { label: `Instagram · ${type}`, tone: 'ready' };
    }
    if (['facebook.com', 'www.facebook.com', 'm.facebook.com', 'web.facebook.com', 'fb.watch'].includes(host)) {
      const type = host === 'fb.watch' || /\/share\//.test(path) ? 'Share link' : /\/reel\//.test(path) ? 'Reel' : 'Video';
      return { label: `Facebook · ${type}`, tone: 'ready' };
    }
    if (['snapchat.com', 'www.snapchat.com', 'story.snapchat.com', 't.snapchat.com'].includes(host)) {
      const type = /\/spotlight\//.test(path) ? 'Spotlight' : host === 't.snapchat.com' ? 'Share link' : 'Story';
      return { label: `Snapchat · ${type}`, tone: 'ready' };
    }
    if (['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be'].includes(host)) {
      return { label: /\/shorts\//.test(path) ? 'YouTube · Short' : 'YouTube · Video', tone: 'warn' };
    }
    return { label: 'Unsupported source', tone: 'warn' };
  } catch {
    return { label: 'Enter a complete HTTPS URL', tone: 'warn' };
  }
}

export default function MediaTool({ locale = 'en' }: { locale?: Locale }) {
  const t = TRANSLATIONS[locale];
  const [url, setUrl] = useState('');
  const [permission, setPermission] = useState(false);
  const [quality, setQuality] = useState<NonNullable<ResolveOptions['videoQuality']>>('1080');
  const [downloadMode, setDownloadMode] = useState<NonNullable<ResolveOptions['downloadMode']>>('auto');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<MediaResult>();
  const [selectedItemIndex, setSelectedItemIndex] = useState(0);
  const [now, setNow] = useState(0);
  const [health, setHealth] = useState<HealthSnapshot | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/health/', { signal: AbortSignal.timeout(4000) })
      .then(r => (r.ok ? r.json() : null))
      .then(data => {
        if (active && data) setHealth(data);
      })
      .catch(() => {
        /* Non-blocking status chip */
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!result) return;
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [result]);

  const detected = identify(url);
  const primaryFormat = result?.formats[0];
  const expiresAt = primaryFormat?.expiresAt ?? '';
  const secondsLeft = result && expiresAt ? Math.max(0, Math.ceil((Date.parse(expiresAt) - now) / 1000)) : 0;
  const activeItem = result?.items?.[selectedItemIndex] ?? result?.items?.[0];

  function change(value: string) {
    setUrl(value);
    setResult(undefined);
    setSelectedItemIndex(0);
    setError('');
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy || !url.trim() || !permission) return;
    setBusy(true);
    setError('');
    setResult(undefined);
    setSelectedItemIndex(0);
    trackEvent('download_attempt', { platform: detected.label, locale });
    try {
      const payload =
        detected.label.startsWith('Original test media')
          ? { url: url.trim(), permissionConfirmed: permission }
          : {
              url: url.trim(),
              permissionConfirmed: permission,
              videoQuality: quality,
              downloadMode,
            };
      const response = await fetch('/api/v1/resolve/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(25000),
      });
      const data = await response.json();
      if (!response.ok) {
        trackEvent('download_failure', { platform: detected.label, locale, errorCode: data.error?.code });
        throw new Error(data.error?.message ?? 'This media could not be resolved.');
      }
      trackEvent('download_success', { platform: data.platform, locale });
      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'The local service is unavailable.');
    } finally {
      setBusy(false);
    }
  }

  async function paste() {
    try {
      const text = await navigator.clipboard.readText();
      if (text) change(text);
    } catch {
      setError('Clipboard access is unavailable. Paste into the field with Ctrl+V or your keyboard.');
    }
  }

  const engineBadge = health?.cobalt?.reachable
    ? `Cobalt ${health.cobalt.version ?? ''} online`.trim()
    : health?.cobalt?.configured
      ? 'Cobalt offline'
      : 'Permission-aware by design';

  return (
    <div className="tool-card">
      <div className="tool-top">
        <span className="source-label">
          <span className={`status-dot dot-${detected.tone}`} />
          {url.trim() ? detected.label : t.waitingLabel}
        </span>
        <span className={`engine-pill ${health?.cobalt?.reachable ? 'engine-online' : ''}`}>{engineBadge}</span>
      </div>

      <form onSubmit={submit}>
        <label className="input-label" htmlFor="media-url">
          {t.urlLabel}
        </label>
        <div className="url-row">
          <input
            id="media-url"
            name="url"
            type="url"
            value={url}
            onChange={e => change(e.target.value)}
            placeholder={t.urlPlaceholder}
            autoComplete="off"
            spellCheck={false}
            required
            disabled={busy}
          />
          <button className="paste-button" type="button" onClick={paste} disabled={busy}>
            {t.pasteBtn}
          </button>
          <button
            className="clear-button"
            aria-label={t.clearLabel}
            type="button"
            onClick={() => change('')}
            disabled={!url || busy}
          >
            ×
          </button>
        </div>

        <fieldset className="options-row" aria-label="Preferred format options">
          <span className="options-label">{t.preferredLabel}</span>
          <select
            aria-label="Preferred video quality"
            value={quality}
            onChange={e => setQuality(e.target.value as NonNullable<ResolveOptions['videoQuality']>)}
            disabled={busy || downloadMode === 'audio'}
          >
            <option value="max">{t.qualityBest}</option>
            <option value="1080">Up to 1080p</option>
            <option value="720">Up to 720p</option>
            <option value="480">Up to 480p</option>
            <option value="360">Up to 360p</option>
          </select>
          <select
            aria-label="Download mode"
            value={downloadMode}
            onChange={e => setDownloadMode(e.target.value as NonNullable<ResolveOptions['downloadMode']>)}
            disabled={busy}
          >
            <option value="auto">{t.modeAuto}</option>
            <option value="audio">{t.modeAudio}</option>
          </select>
          <span className="options-hint">{t.optionsHint}</span>
        </fieldset>

        <div className="tool-bottom">
          <label className="permission">
            <input
              type="checkbox"
              checked={permission}
              onChange={e => setPermission(e.target.checked)}
              disabled={busy}
            />
            {t.permissionLabel}
          </label>
          <button className="primary" type="submit" disabled={!url.trim() || !permission || busy}>
            {busy ? t.checkingBtn : t.checkBtn}
            <span aria-hidden="true">↗</span>
          </button>
        </div>
      </form>

      <div className="sample-line">
        <span>{t.sampleLead}</span>
        <button
          type="button"
          onClick={() => {
            change(SAMPLE_URL);
            setPermission(true);
          }}
          disabled={busy}
        >
          {t.sampleBtn} <span aria-hidden="true">→</span>
        </button>
      </div>

      <div aria-live="polite" aria-busy={busy}>
        {busy && <p className="message loading">{t.loadingMsg}</p>}
        {error && (
          <div className="message error" role="alert">
            <strong>{t.errorPrefix}</strong> {error}
          </div>
        )}

        {result && (
          <section className="result" aria-label="Media result">
            <div className="result-preview">
              {result.fixture ? (
                <>
                  <img
                    src={result.previewUrl}
                    alt="Preview of the original green VIDLOAD test video"
                    width="160"
                    height="90"
                  />
                  {result.previewType === 'video' && primaryFormat && secondsLeft > 0 && (
                    <video
                      className="preview-video"
                      controls
                      playsInline
                      preload="metadata"
                      poster={result.previewUrl}
                      src={primaryFormat.previewUrl ?? primaryFormat.downloadUrl}
                    >
                      <track kind="captions" />
                    </video>
                  )}
                </>
              ) : activeItem ? (
                activeItem.mediaType === 'video' && secondsLeft > 0 ? (
                  <video
                    key={activeItem.previewUrl}
                    className="preview-video"
                    controls
                    playsInline
                    preload="metadata"
                    poster={activeItem.thumbUrl}
                    src={activeItem.previewUrl}
                  >
                    <track kind="captions" />
                  </video>
                ) : (
                  <img
                    src={activeItem.previewUrl}
                    alt={`Preview item ${activeItem.index + 1} from ${result.title}`}
                    width="240"
                    height="180"
                  />
                )
              ) : result.previewType === 'video' && primaryFormat && secondsLeft > 0 ? (
                <video
                  className="preview-video"
                  controls
                  playsInline
                  preload="metadata"
                  src={primaryFormat.previewUrl ?? result.previewUrl}
                >
                  <track kind="captions" />
                </video>
              ) : result.previewType === 'audio' && primaryFormat && secondsLeft > 0 ? (
                <audio className="preview-audio" controls preload="metadata" src={primaryFormat.previewUrl ?? primaryFormat.downloadUrl}>
                  <track kind="captions" />
                </audio>
              ) : result.previewType === 'image' && secondsLeft > 0 ? (
                <img src={result.previewUrl} alt={`Preview of ${result.title}`} width="240" height="180" />
              ) : (
                <p className="preview-unavailable">
                  Browser preview is unavailable for this format. Use the verified download button if eligible.
                </p>
              )}
            </div>

            <div className="result-meta">
              <strong>{result.title}</strong>
              <p>
                {result.fixture ? 'Original local sample' : `Engine: ${result.engine ?? 'cobalt'}`} ·{' '}
                {primaryFormat?.mime ?? 'unknown'}
                {typeof primaryFormat?.bytes === 'number' ? ` · ${(primaryFormat.bytes / 1024).toFixed(1)} KB` : ' · Size streamed on download'}
              </p>
              <p>
                {result.cacheHit ? 'Cached metadata' : 'Fresh source check'} · {result.measurements.resolveMs} ms
              </p>
              <p aria-live="off">
                {secondsLeft > 0
                  ? `${t.expiresPrefix} ${secondsLeft} seconds`
                  : t.expiredMsg}
              </p>

              {result.items && result.items.length > 1 && (
                <fieldset className="picker-strip" aria-label="Multiple media items">
                  {result.items.map(item => (
                    <button
                      key={item.index}
                      type="button"
                      className={`picker-chip ${item.index === (activeItem?.index ?? 0) ? 'active' : ''}`}
                      onClick={() => setSelectedItemIndex(item.index)}
                    >
                      #{item.index + 1} {item.mediaType.toUpperCase()}
                    </button>
                  ))}
                </fieldset>
              )}

              {secondsLeft > 0 && (
                <div className="download-actions">
                  {activeItem ? (
                    <a className="download" href={activeItem.downloadUrl} download rel="noreferrer">
                      Download Item #{activeItem.index + 1} <span aria-hidden="true">↓</span>
                    </a>
                  ) : (
                    result.formats.map(format => (
                      <a
                        key={format.id ?? format.extension}
                        className="download"
                        href={format.downloadUrl}
                        download
                        rel="noreferrer"
                      >
                        {t.downloadBtn} {format.extension.toUpperCase()} <span aria-hidden="true">↓</span>
                      </a>
                    ))
                  )}
                  <button className="reset-link" type="button" onClick={() => change('')}>
                    {t.checkAnotherBtn}
                  </button>
                </div>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
