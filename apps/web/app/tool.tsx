'use client';

import { useEffect, useRef, useState } from 'react';
import type { Locale, ResolveOptions } from '@vidload/shared';
import { LocalMediaStudio } from './components/local-media-studio';
import {
  AlertIcon,
  ClearIcon,
  DownloadIcon,
  PasteIcon,
  PlatformIcon,
  ShieldIcon,
  type PlatformKey,
} from './components/platform-icons';
import {
  ClientProcessorError,
  fetchAuthorizedMediaForProcessing,
  runClientProcessingJob,
  saveProcessedBlob,
  terminateClientProcessor,
} from './lib/client-processor';
import {
  detectPlatform,
  getDownloadModeLabel,
  orchestrateUrl,
  type OrchestratedMediaResult,
} from './lib/download-orchestrator';
import { TRANSLATIONS } from './lib/i18n';
import { trackEvent } from './lib/site-config';
import { recordV11Metric } from './lib/v11-metrics';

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

type ToolStatusLabel =
  | ''
  | 'Checking link'
  | 'Media available'
  | 'Download started'
  | 'Unsupported link'
  | 'Source unavailable'
  | 'Processing on your device';

function toPlatformIconKey(platform: ReturnType<typeof detectPlatform>['platform']): PlatformKey {
  if (platform === 'instagram' || platform === 'facebook' || platform === 'snapchat' || platform === 'youtube') {
    return platform;
  }
  if (platform === 'owned-test') return 'original';
  return 'unknown';
}

export default function MediaTool({ locale = 'en' }: { locale?: Locale }) {
  const t = TRANSLATIONS[locale];
  const [url, setUrl] = useState('');
  const [quality, setQuality] = useState<NonNullable<ResolveOptions['videoQuality']>>('max');
  const [downloadMode, setDownloadMode] = useState<NonNullable<ResolveOptions['downloadMode']>>('auto');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [statusLabel, setStatusLabel] = useState<ToolStatusLabel>('');
  const [result, setResult] = useState<OrchestratedMediaResult>();
  const [selectedItemIndex, setSelectedItemIndex] = useState(0);
  const [now, setNow] = useState(0);

  // Direct-source optional on-device processing state
  const [clientBusy, setClientBusy] = useState(false);
  const [clientStatus, setClientStatus] = useState('');
  const [clientPercent, setClientPercent] = useState<number | null>(null);
  const [clientError, setClientError] = useState('');
  const [clientOutput, setClientOutput] = useState<{
    blob: Blob;
    filename: string;
    mime: string;
    url: string;
  } | null>(null);

  const activeReqRef = useRef<AbortController | null>(null);
  const clientAbortRef = useRef<AbortController | null>(null);
  const clientBlobUrlRef = useRef<string | null>(null);

  function clearClientOutput() {
    if (clientBlobUrlRef.current) {
      URL.revokeObjectURL(clientBlobUrlRef.current);
      clientBlobUrlRef.current = null;
    }
    setClientOutput(null);
  }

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
      clientAbortRef.current?.abort();
      if (clientBlobUrlRef.current) {
        URL.revokeObjectURL(clientBlobUrlRef.current);
        clientBlobUrlRef.current = null;
      }
      terminateClientProcessor();
    };
  }, []);

  useEffect(() => {
    if (!result) return;
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [result]);

  const detectedInfo = detectPlatform(url);
  const detectedIconKey = toPlatformIconKey(detectedInfo.platform);
  const detectedLabel =
    detectedInfo.platform === 'owned-test'
      ? t.detectSample
      : detectedInfo.platform === 'youtube'
        ? `YouTube · ${t.ytGuideBadge}`
        : detectedInfo.platform === 'unknown'
          ? url.trim().startsWith('http')
            ? t.detectUnsupported
            : t.detectInvalidUrl
          : detectedInfo.detail;

  const primaryFormat = result?.formats[0];
  const isDirectSource = result?.deliveryMode === 'direct-source';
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
        : detectedIconKey;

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
    clientAbortRef.current?.abort();
    clearClientOutput();
    setClientBusy(false);
    setClientStatus('');
    setClientError('');
    setClientPercent(null);
    setUrl(value);
    setResult(undefined);
    setSelectedItemIndex(0);
    setError('');
    setStatusLabel('');
  }

  function cancelResolve() {
    activeReqRef.current?.abort();
    activeReqRef.current = null;
    setBusy(false);
    setStatusLabel('');
  }

  function cancelDirectProcessing() {
    clientAbortRef.current?.abort();
    clientAbortRef.current = null;
    terminateClientProcessor();
    setClientBusy(false);
    setClientPercent(null);
    setClientStatus('Cancelled.');
    setStatusLabel('Media available');
  }

  async function runResolve() {
    const trimmed = url.trim();
    if (busy || !trimmed) return;
    activeReqRef.current?.abort();
    clientAbortRef.current?.abort();
    clearClientOutput();
    setClientError('');
    setClientStatus('');
    setClientPercent(null);

    const controller = new AbortController();
    activeReqRef.current = controller;
    const timeoutId = setTimeout(() => controller.abort(), 25_000);

    setBusy(true);
    setError('');
    setResult(undefined);
    setSelectedItemIndex(0);
    setStatusLabel('Checking link');
    trackEvent('url_submitted', { platform: detectedIconKey, locale });
    trackEvent('media_resolution_started', { platform: detectedIconKey, locale });

    try {
      const outcome = await orchestrateUrl({
        rawUrl: trimmed,
        videoQuality: quality,
        downloadMode,
        messages: clientErrorMessages,
        signal: controller.signal,
      });

      if (!outcome.ok) {
        if (outcome.aborted) {
          setStatusLabel('');
          return;
        }
        trackEvent('media_resolution_failed', {
          platform: outcome.platform,
          locale,
          errorCode: outcome.code,
        });
        setStatusLabel(
          outcome.code === 'UNSUPPORTED_PLATFORM' || outcome.code === 'UNSUPPORTED_URL' || outcome.code === 'INVALID_URL'
            ? 'Unsupported link'
            : 'Source unavailable',
        );
        setError(outcome.message);
        return;
      }

      trackEvent('media_resolution_success', {
        platform: outcome.platform,
        locale,
        mediaType: outcome.result.mediaType,
      });
      setResult(outcome.result);
      setStatusLabel('Media available');
    } finally {
      clearTimeout(timeoutId);
      if (activeReqRef.current === controller) {
        activeReqRef.current = null;
        setBusy(false);
      }
    }
  }

  async function runDirectClientProcess() {
    if (!primaryFormat?.downloadUrl || clientBusy) return;
    clientAbortRef.current?.abort();
    clearClientOutput();
    setClientError('');
    setClientPercent(null);

    const controller = new AbortController();
    clientAbortRef.current = controller;
    setClientBusy(true);
    setStatusLabel('Processing on your device');
    setClientStatus('Preparing download for on-device processing…');

    try {
      const fetched = await fetchAuthorizedMediaForProcessing(
        primaryFormat.downloadUrl,
        undefined,
        controller.signal,
      );
      const operation = downloadMode === 'audio' ? 'extract-audio-m4a' : 'remux-mp4';
      const processed = await runClientProcessingJob({
        operation,
        file: fetched.blob,
        filename: fetched.filename,
        signal: controller.signal,
        onProgress: event => {
          if (controller.signal.aborted) return;
          setClientPercent(event.percent);
          setClientStatus(event.message);
        },
      });
      const blobUrl = URL.createObjectURL(processed.blob);
      clientBlobUrlRef.current = blobUrl;
      setClientOutput({
        blob: processed.blob,
        filename: processed.filename,
        mime: processed.mime,
        url: blobUrl,
      });
      setClientStatus('Processing completed on your device.');
      setClientPercent(100);
      setStatusLabel('Media available');
    } catch (e) {
      if (e instanceof ClientProcessorError && e.code === 'CANCELLED') {
        setClientStatus('Cancelled.');
        setStatusLabel('Media available');
        return;
      }
      setClientError(
        e instanceof ClientProcessorError
          ? e.message
          : 'Unable to process this file in the browser.',
      );
      setStatusLabel('Source unavailable');
    } finally {
      if (clientAbortRef.current === controller) {
        clientAbortRef.current = null;
        setClientBusy(false);
      }
    }
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    void runResolve();
  }

  function retrySubmit() {
    if (busy || !url.trim()) return;
    trackEvent('retry_clicked', { platform: detectedIconKey, locale });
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

  function handleDownloadClick(mediaType?: string) {
    recordV11Metric({ type: 'download_start' });
    setStatusLabel('Download started');
    trackEvent('download_clicked', {
      platform: result?.platform ?? detectedIconKey,
      locale,
      mediaType,
    });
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
                <PlatformIcon platform={detectedIconKey} size={18} />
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
            <span className={`detected-pill tone-${detectedInfo.tone}`}>
              {url.trim() ? detectedLabel : t.waitingLabel}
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

        <div aria-live="polite" aria-busy={busy || clientBusy}>
          {busy && (
            <div className="message loading">
              <span>{t.loadingMsg}</span>
              <button type="button" className="cancel-btn" onClick={cancelResolve}>
                Cancel
              </button>
            </div>
          )}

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
                      autoPlay={false}
                      preload="metadata"
                      poster={result.previewUrl}
                      src={primaryFormat.previewUrl ?? primaryFormat.downloadUrl}
                      onLoadedMetadata={() =>
                        trackEvent('preview_loaded', { platform: result.platform, locale, mediaType: 'video' })
                      }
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
                      autoPlay={false}
                      preload="none"
                      poster={activeItem.thumbUrl}
                      src={activeItem.previewUrl}
                      onLoadedMetadata={() =>
                        trackEvent('preview_loaded', { platform: result.platform, locale, mediaType: 'video' })
                      }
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
                    autoPlay={false}
                    preload="none"
                    src={primaryFormat.previewUrl ?? result.previewUrl}
                    onLoadedMetadata={() =>
                      trackEvent('preview_loaded', { platform: result.platform, locale, mediaType: 'video' })
                    }
                  >
                    <track kind="captions" />
                  </video>
                ) : result.previewType === 'audio' && primaryFormat && secondsLeft > 0 ? (
                  <audio
                    className="preview-audio"
                    controls
                    preload="none"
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
                <div className="result-badges">
                  <span className="mode-badge">{getDownloadModeLabel(result.deliveryMode)}</span>
                  {statusLabel && <span className="status-pill tone-ready">{statusLabel}</span>}
                </div>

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

                {isDirectSource && (
                  <p className="direct-note">
                    Cross-origin browsers may open the video in a new tab — use the player three-dot menu or Save As to save.
                  </p>
                )}

                {secondsLeft > 0 ? (
                  !isDirectSource && (
                    <p className="result-expiry" aria-live="off">
                      {`${t.expiresPrefix} ${secondsLeft}s`}
                    </p>
                  )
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
                        onClick={() => handleDownloadClick(activeItem.mediaType)}
                      >
                        <DownloadIcon size={16} />
                        <span>
                          {t.downloadBtn} #{activeItem.index + 1}
                        </span>
                      </a>
                    ) : isDirectSource && primaryFormat ? (
                      <a
                        className="download-btn"
                        href={primaryFormat.downloadUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        download={result.title}
                        onClick={() => handleDownloadClick(primaryFormat.mediaType)}
                      >
                        <DownloadIcon size={16} />
                        <span>
                          {t.downloadBtn} {primaryFormat.extension.toUpperCase()}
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
                          onClick={() => handleDownloadClick(format.mediaType)}
                        >
                          <DownloadIcon size={16} />
                          <span>
                            {t.downloadBtn} {format.extension.toUpperCase()}
                          </span>
                        </a>
                      ))
                    )}

                    {isDirectSource && primaryFormat && !clientBusy && (
                      <button
                        type="button"
                        className="reset-link"
                        onClick={() => void runDirectClientProcess()}
                      >
                        Process on this device (remux / audio)
                      </button>
                    )}

                    {clientBusy && (
                      <button type="button" className="cancel-btn" onClick={cancelDirectProcessing}>
                        Cancel
                      </button>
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

                {(clientBusy || clientStatus) && (
                  <div className="studio-progress">
                    <p className="studio-status-text">
                      {clientStatus}
                      {clientBusy && clientPercent !== null ? ` (${clientPercent}%)` : ''}
                    </p>
                    {clientBusy && clientPercent !== null && (
                      <progress max={100} value={clientPercent} aria-label="On-device processing progress" />
                    )}
                  </div>
                )}

                {clientError && (
                  <p className="direct-note error-note" role="alert">
                    {clientError}
                  </p>
                )}

                {clientOutput && (
                  <div className="direct-output">
                    <button
                      type="button"
                      className="download-btn"
                      onClick={() => void saveProcessedBlob(clientOutput.blob, clientOutput.filename)}
                    >
                      <DownloadIcon size={15} />
                      <span>Save processed {clientOutput.filename}</span>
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

      <LocalMediaStudio defaultOpen={false} />
    </>
  );
}
