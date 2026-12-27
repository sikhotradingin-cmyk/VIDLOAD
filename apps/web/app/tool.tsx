'use client';
import { useEffect, useRef, useState } from 'react';
import type { Locale, MediaResult, ResolveOptions } from '@vidload/shared';
import {
  AlertIcon,
  ClearIcon,
  DownloadIcon,
  PasteIcon,
  PlatformIcon,
  ShieldIcon,
  type PlatformKey,
} from './components/platform-icons';
import { classifyFetchException, safeParseApiResponse } from './lib/api-client';
import { TRANSLATIONS, type LocaleStrings } from './lib/i18n';
import { trackEvent } from './lib/site-config';

const VALID_QUALITIES: ReadonlyArray<NonNullable<ResolveOptions['videoQuality']>> = [
  'max',
  '1080',
  '720',
  '480',
  '360',
];
const VALID_MODES: ReadonlyArray<NonNullable<ResolveOptions['downloadMode']>> = ['auto', 'audio'];
const QUALITY_STORAGE_KEY = 'vidload_quality';
const MODE_STORAGE_KEY = 'vidload_mode';

function identify(
  value: string,
  t: LocaleStrings,
): { platform: PlatformKey; label: string; tone: 'neutral' | 'ready' | 'warn' } {
  const trimmed = value.trim();
  if (!trimmed) return { platform: 'unknown', label: '', tone: 'neutral' };
  try {
    const u = new URL(trimmed);
    const host = u.hostname.toLowerCase();
    const path = u.pathname;
    if (host === 'media.vidload.test') {
      return { platform: 'original', label: t.detectSample, tone: 'ready' };
    }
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
      return { platform: 'instagram', label: `Instagram · ${type}`, tone: 'ready' };
    }
    if (['facebook.com', 'www.facebook.com', 'm.facebook.com', 'web.facebook.com', 'fb.watch'].includes(host)) {
      const type = host === 'fb.watch' || /\/share\//.test(path) ? 'Share link' : /\/reel\//.test(path) ? 'Reel' : 'Video';
      return { platform: 'facebook', label: `Facebook · ${type}`, tone: 'ready' };
    }
    if (['snapchat.com', 'www.snapchat.com', 'story.snapchat.com', 't.snapchat.com'].includes(host)) {
      const type = /\/spotlight\//.test(path) ? 'Spotlight' : host === 't.snapchat.com' ? 'Share link' : 'Story';
      return { platform: 'snapchat', label: `Snapchat · ${type}`, tone: 'ready' };
    }
    if (['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be'].includes(host)) {
      return { platform: 'youtube', label: `YouTube · ${t.ytGuideBadge}`, tone: 'warn' };
    }
    return { platform: 'unknown', label: t.detectUnsupported, tone: 'warn' };
  } catch {
    return { platform: 'unknown', label: t.detectInvalidUrl, tone: 'warn' };
  }
}

export default function MediaTool({ locale = 'en' }: { locale?: Locale }) {
  const t = TRANSLATIONS[locale];
  const [url, setUrl] = useState('');
  const [quality, setQuality] = useState<NonNullable<ResolveOptions['videoQuality']>>('max');
  const [downloadMode, setDownloadMode] = useState<NonNullable<ResolveOptions['downloadMode']>>('auto');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<MediaResult>();
  const [selectedItemIndex, setSelectedItemIndex] = useState(0);
  const [now, setNow] = useState(0);
  const activeReqRef = useRef<AbortController | null>(null);

  useEffect(() => {
    try {
      const savedQuality = window.localStorage.getItem(QUALITY_STORAGE_KEY);
      if (savedQuality && (VALID_QUALITIES as readonly string[]).includes(savedQuality)) {
        setQuality(savedQuality as NonNullable<ResolveOptions['videoQuality']>);
      }
      const savedMode = window.localStorage.getItem(MODE_STORAGE_KEY);
      if (savedMode && (VALID_MODES as readonly string[]).includes(savedMode)) {
        setDownloadMode(savedMode as NonNullable<ResolveOptions['downloadMode']>);
      }
    } catch {
      // Storage may be unavailable in private browsing or restricted contexts.
    }
  }, []);

  useEffect(() => {
    return () => {
      activeReqRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (!result) return;
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [result]);

  const detected = identify(url, t);
  const primaryFormat = result?.formats[0];
  const expiresAt = primaryFormat?.expiresAt ?? '';
  const secondsLeft = result && expiresAt ? Math.max(0, Math.ceil((Date.parse(expiresAt) - now) / 1000)) : 0;
  const activeItem = result?.items?.[selectedItemIndex] ?? result?.items?.[0];

  const clientErrorMessages = {
    serviceUnavailable: t.errServiceUnavailable,
    rateLimited: t.errRateLimited,
    timeout: t.errTimeout,
    network: t.errNetwork,
    invalidUrl: t.errInvalidUrl,
    generic: t.errServiceUnavailable,
  };

  const resultPlatform: PlatformKey =
    result?.platform === 'instagram' ||
    result?.platform === 'facebook' ||
    result?.platform === 'snapchat' ||
    result?.platform === 'youtube'
      ? result.platform
      : result?.fixture
        ? 'original'
        : detected.platform;

  function updateQuality(next: NonNullable<ResolveOptions['videoQuality']>) {
    setQuality(next);
    try {
      window.localStorage.setItem(QUALITY_STORAGE_KEY, next);
    } catch {
      // Ignore storage write errors.
    }
  }

  function updateMode(next: NonNullable<ResolveOptions['downloadMode']>) {
    setDownloadMode(next);
    try {
      window.localStorage.setItem(MODE_STORAGE_KEY, next);
    } catch {
      // Ignore storage write errors.
    }
  }

  function change(value: string) {
    activeReqRef.current?.abort();
    setUrl(value);
    setResult(undefined);
    setSelectedItemIndex(0);
    setError('');
  }

  async function runResolve() {
    const trimmed = url.trim();
    if (busy || !trimmed) return;
    activeReqRef.current?.abort();
    const controller = new AbortController();
    activeReqRef.current = controller;
    const timeoutId = setTimeout(() => controller.abort(), 25_000);

    setBusy(true);
    setError('');
    setResult(undefined);
    setSelectedItemIndex(0);
    trackEvent('url_submitted', { platform: detected.platform, locale });
    trackEvent('media_resolution_started', { platform: detected.platform, locale });

    try {
      // Backend permission enforcement remains mandatory; submission follows visible rights notice.
      const payload =
        detected.platform === 'original'
          ? { url: trimmed, permissionConfirmed: true }
          : {
              url: trimmed,
              permissionConfirmed: true,
              videoQuality: quality,
              downloadMode,
            };
      const response = await fetch('/api/v1/resolve/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      const parsed = await safeParseApiResponse<MediaResult>(response, clientErrorMessages);
      if (!parsed.ok) {
        trackEvent('media_resolution_failed', { platform: detected.platform, locale, errorCode: parsed.code });
        setError(parsed.message);
        return;
      }
      trackEvent('media_resolution_success', {
        platform: parsed.data.platform,
        locale,
        mediaType: parsed.data.mediaType,
      });
      setResult(parsed.data);
    } catch (e) {
      if (e instanceof Error && e.name === 'AbortError' && activeReqRef.current !== controller) {
        return;
      }
      const classified = classifyFetchException(e, clientErrorMessages);
      trackEvent('media_resolution_failed', { platform: detected.platform, locale, errorCode: classified.code });
      setError(classified.message);
    } finally {
      clearTimeout(timeoutId);
      if (activeReqRef.current === controller) {
        activeReqRef.current = null;
        setBusy(false);
      }
    }
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    void runResolve();
  }

  function retrySubmit() {
    if (busy || !url.trim()) return;
    trackEvent('retry_clicked', { platform: detected.platform, locale });
    void runResolve();
  }

  async function paste() {
    try {
      const text = await navigator.clipboard.readText();
      if (text) change(text);
    } catch {
      setError(t.errClipboard);
    }
  }

  return (
    <>
      <div className="tool-card">
        <form className="tool-form" onSubmit={submit}>
          <label className="sr-only" htmlFor="media-url">
            {t.urlLabel}
          </label>
          <div className="url-bar">
            <div className="url-input-wrap">
              <span className="url-prefix-icon">
                <PlatformIcon platform={detected.platform} size={18} />
              </span>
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
              {url && (
                <button
                  className="clear-button"
                  aria-label={t.clearLabel}
                  type="button"
                  onClick={() => change('')}
                  disabled={busy}
                >
                  <ClearIcon size={16} />
                </button>
              )}
              <button className="paste-button" type="button" onClick={paste} disabled={busy}>
                <PasteIcon size={14} />
                <span className="paste-text">{t.pasteBtn}</span>
              </button>
            </div>
            <button className="primary-cta" type="submit" disabled={!url.trim() || busy}>
              <DownloadIcon size={17} />
              <span>{busy ? t.submittingBtn : t.submitBtn}</span>
            </button>
          </div>

          <div className="tool-meta-row">
            <span className={`detected-pill tone-${detected.tone}`}>
              {url.trim() ? detected.label : t.waitingLabel}
            </span>
            <fieldset className="options-row" aria-label={t.preferredLabel}>
              <span className="sr-only">{t.preferredLabel}</span>
              <select
                aria-label={t.qualityBest}
                value={quality}
                onChange={e => updateQuality(e.target.value as NonNullable<ResolveOptions['videoQuality']>)}
                disabled={busy || downloadMode === 'audio'}
              >
                <option value="max">{t.qualityBest}</option>
                <option value="1080">{t.upToPrefix} 1080p</option>
                <option value="720">{t.upToPrefix} 720p</option>
                <option value="480">{t.upToPrefix} 480p</option>
                <option value="360">{t.upToPrefix} 360p</option>
              </select>
              <select
                aria-label={t.modeAuto}
                value={downloadMode}
                onChange={e => updateMode(e.target.value as NonNullable<ResolveOptions['downloadMode']>)}
                disabled={busy}
              >
                <option value="auto">{t.modeAuto}</option>
                <option value="audio">{t.modeAudio}</option>
              </select>
            </fieldset>
          </div>
        </form>

        <div aria-live="polite" aria-busy={busy}>
          {busy && <p className="message loading">{t.loadingMsg}</p>}
          {error && (
            <div className="message error" role="alert">
              <div className="error-content">
                <AlertIcon size={17} />
                <span>
                  <strong>{t.errorPrefix}</strong> {error}
                </span>
              </div>
              {url.trim() && !busy && (
                <div className="error-actions">
                  <button type="button" className="retry-btn" onClick={() => retrySubmit()}>
                    {t.retryBtn}
                  </button>
                </div>
              )}
            </div>
          )}

          {result && (
            <section className="result" aria-label="Media result">
              <div className="result-preview">
                {result.fixture ? (
                  result.previewType === 'video' && primaryFormat && secondsLeft > 0 ? (
                    <video
                      className="preview-video"
                      controls
                      playsInline
                      preload="metadata"
                      poster={result.previewUrl}
                      src={primaryFormat.previewUrl ?? primaryFormat.downloadUrl}
                      onLoadedMetadata={() => trackEvent('preview_loaded', { platform: result.platform, locale, mediaType: 'video' })}
                    >
                      <track kind="captions" />
                    </video>
                  ) : (
                    <img src={result.previewUrl} alt={result.title} width="300" height="169" />
                  )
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
                      onLoadedMetadata={() => trackEvent('preview_loaded', { platform: result.platform, locale, mediaType: 'video' })}
                    >
                      <track kind="captions" />
                    </video>
                  ) : (
                    <img
                      src={activeItem.previewUrl}
                      alt={`${result.title} #${activeItem.index + 1}`}
                      width="300"
                      height="225"
                    />
                  )
                ) : result.previewType === 'video' && primaryFormat && secondsLeft > 0 ? (
                  <video
                    className="preview-video"
                    controls
                    playsInline
                    preload="metadata"
                    src={primaryFormat.previewUrl ?? result.previewUrl}
                    onLoadedMetadata={() => trackEvent('preview_loaded', { platform: result.platform, locale, mediaType: 'video' })}
                  >
                    <track kind="captions" />
                  </video>
                ) : result.previewType === 'audio' && primaryFormat && secondsLeft > 0 ? (
                  <audio
                    className="preview-audio"
                    controls
                    preload="metadata"
                    src={primaryFormat.previewUrl ?? primaryFormat.downloadUrl}
                  >
                    <track kind="captions" />
                  </audio>
                ) : result.previewType === 'image' && secondsLeft > 0 ? (
                  <img src={result.previewUrl} alt={result.title} width="300" height="225" />
                ) : (
                  <p className="preview-unavailable">{t.optionsHint}</p>
                )}
              </div>

              <div className="result-meta">
                <div className="result-head">
                  <PlatformIcon platform={resultPlatform} size={20} />
                  <h3 className="result-title">{result.title}</h3>
                </div>
                <p className="result-details">
                  {primaryFormat?.extension ? primaryFormat.extension.toUpperCase() : 'MEDIA'}
                  {primaryFormat?.mime ? ` · ${primaryFormat.mime}` : ''}
                  {typeof primaryFormat?.bytes === 'number'
                    ? ` · ${(primaryFormat.bytes / 1024).toFixed(1)} KB`
                    : ''}
                </p>
                {secondsLeft > 0 ? (
                  <p className="result-expiry" aria-live="off">
                    {`${t.expiresPrefix} ${secondsLeft}s`}
                  </p>
                ) : (
                  <div className="result-expiry-row">
                    <p className="result-expiry" aria-live="off">
                      {t.expiredMsg}
                    </p>
                    {url.trim() && !busy && (
                      <button type="button" className="retry-btn" onClick={() => retrySubmit()}>
                        {t.refreshLinkBtn}
                      </button>
                    )}
                  </div>
                )}

                {result.items && result.items.length > 1 && (
                  <fieldset className="picker-strip" aria-label={t.supportedPlatformsTitle}>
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
                      <a
                        className="download-btn"
                        href={activeItem.downloadUrl}
                        download
                        rel="noreferrer"
                        onClick={() => trackEvent('download_clicked', { platform: result.platform, locale, mediaType: activeItem.mediaType })}
                      >
                        <DownloadIcon size={16} />
                        <span>
                          {t.downloadBtn} #{activeItem.index + 1}
                        </span>
                      </a>
                    ) : (
                      result.formats.map(format => (
                        <a
                          key={format.id ?? format.extension}
                          className="download-btn"
                          href={format.downloadUrl}
                          download
                          rel="noreferrer"
                          onClick={() => trackEvent('download_clicked', { platform: result.platform, locale, mediaType: format.mediaType })}
                        >
                          <DownloadIcon size={16} />
                          <span>
                            {t.downloadBtn} {format.extension.toUpperCase()}
                          </span>
                        </a>
                      ))
                    )}
                    <button
                      className="reset-link"
                      type="button"
                      onClick={() => {
                        trackEvent('retry_clicked', { platform: result.platform, locale });
                        change('');
                      }}
                    >
                      {t.checkAnotherBtn}
                    </button>
                  </div>
                )}
              </div>
            </section>
          )}
        </div>
      </div>

      <p className="rights-notice">
        <ShieldIcon size={14} />
        <span>{t.rightsNotice}</span>
      </p>
    </>
  );
}
