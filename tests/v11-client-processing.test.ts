import { readFile } from 'node:fs/promises';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { handleHealthRequest, handleResolveRequest, handleStreamRequest } from '../apps/web/app/lib/api-runtime.js';
import { getClientFeatureFlags, getServerFeatureFlags } from '../apps/web/app/lib/feature-flags.js';
import { detectDeviceCapabilities, formatMegabytes } from '../apps/web/app/lib/device-capabilities.js';
import {
  detectPlatform,
  getDownloadModeLabel,
  orchestrateUrl,
  stripTrackingParams,
  validateDirectMediaUrl,
} from '../apps/web/app/lib/download-orchestrator.js';
import { getV11MetricsSnapshot, recordV11Metric, resetV11Metrics } from '../apps/web/app/lib/v11-metrics.js';

const ORIGINAL_ENV = { ...process.env };
const ORIGINAL_FETCH = globalThis.fetch;

afterEach(() => {
  for (const key of Object.keys(process.env)) {
    if (!(key in ORIGINAL_ENV)) delete process.env[key];
  }
  Object.assign(process.env, ORIGINAL_ENV);
  globalThis.fetch = ORIGINAL_FETCH;
  resetV11Metrics();
  vi.restoreAllMocks();
});

const makeResolveReq = (body: unknown, ip: string) =>
  new Request('https://vidload.in/api/v1/resolve/', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': ip },
    body: JSON.stringify(body),
  });

describe('V11 feature flags and fail-closed defaults', () => {
  it('enforces exact V11 default flags for server and client', () => {
    const serverDefaults = getServerFeatureFlags({ NODE_ENV: 'production' });
    expect(serverDefaults).toEqual({
      directDownloadEnabled: true,
      clientProcessingEnabled: true,
      serverProcessingEnabled: false,
      paidApiEnabled: false,
      mediaProxyEnabled: false,
    });
    delete process.env.NEXT_PUBLIC_DIRECT_DOWNLOAD_ENABLED;
    delete process.env.NEXT_PUBLIC_CLIENT_PROCESSING_ENABLED;
    delete process.env.NEXT_PUBLIC_SERVER_PROCESSING_ENABLED;
    delete process.env.NEXT_PUBLIC_PAID_API_ENABLED;
    delete process.env.NEXT_PUBLIC_MEDIA_PROXY_ENABLED;
    expect(getClientFeatureFlags()).toEqual(serverDefaults);
  });

  it('exposes flags on GET /api/health/ and blocks /api/v1/stream/ when MEDIA_PROXY_ENABLED=false', async () => {
    delete process.env.SERVER_PROCESSING_ENABLED;
    delete process.env.MEDIA_PROXY_ENABLED;
    delete process.env.COBALT_ENABLED;
    delete process.env.COBALT_URL;

    const health = await handleHealthRequest();
    expect(health.status).toBe(200);
    const body = (await health.json()) as {
      flags: Record<string, boolean>;
      liveness: { ok: boolean };
      readiness: { ok: boolean };
      verifiedMedia: boolean;
      productionReady: boolean;
    };
    expect(body.flags).toEqual({
      directDownloadEnabled: true,
      clientProcessingEnabled: true,
      serverProcessingEnabled: false,
      paidApiEnabled: false,
      mediaProxyEnabled: false,
    });
    expect(body.liveness.ok).toBe(true);
    expect(body.readiness.ok).toBe(false);
    expect(body.verifiedMedia).toBe(false);
    expect(body.productionReady).toBe(false);

    const stream = await handleStreamRequest(new Request('https://vidload.in/api/v1/stream/s?t=abc&expires=9999999999999&sig=00'));
    expect(stream.status).toBe(403);
    expect(((await stream.json()) as { error: { code: string } }).error.code).toBe('MEDIA_PROXY_DISABLED');
  });

  it('refuses Cobalt server resolution when SERVER_PROCESSING_ENABLED is false even if COBALT_ENABLED=true', async () => {
    delete process.env.SERVER_PROCESSING_ENABLED;
    process.env.COBALT_ENABLED = 'true';
    process.env.COBALT_URL = 'https://cobalt.example.com';

    const fetchSpy = vi.fn();
    globalThis.fetch = fetchSpy as typeof fetch;

    const resp = await handleResolveRequest(
      makeResolveReq({ url: 'https://www.instagram.com/reel/abc123/', permissionConfirmed: true }, '203.0.113.10'),
    );
    expect(resp.status).toBe(422);
    expect(((await resp.json()) as { error: { code: string } }).error.code).toBe('INTEGRATION_BLOCKED');
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});

describe('V11 Cobalt response handling (redirect, tunnel, local-processing, picker)', () => {
  it('returns Mode 1 Direct Source on Cobalt redirect without media proxying', async () => {
    process.env.SERVER_PROCESSING_ENABLED = 'true';
    process.env.COBALT_ENABLED = 'true';
    process.env.COBALT_URL = 'https://cobalt.example.com';
    delete process.env.MEDIA_PROXY_ENABLED;

    globalThis.fetch = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({ status: 'redirect', url: 'https://cdn.example.net/direct.mp4', filename: 'direct.mp4' }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      ),
    ) as typeof fetch;

    const resp = await handleResolveRequest(
      makeResolveReq({ url: 'https://www.instagram.com/reel/direct1/', permissionConfirmed: true }, '203.0.113.20'),
    );
    expect(resp.status).toBe(200);
    const data = (await resp.json()) as { deliveryMode: string; formats: Array<{ method: string; downloadUrl: string }> };
    expect(data.deliveryMode).toBe('direct-source');
    expect(data.formats[0].method).toBe('direct-authorized');
    expect(data.formats[0].downloadUrl).toBe('https://cdn.example.net/direct.mp4');
  });

  it('never treats Cobalt tunnel URLs as direct-source and blocks when MEDIA_PROXY_ENABLED=false', async () => {
    process.env.SERVER_PROCESSING_ENABLED = 'true';
    process.env.COBALT_ENABLED = 'true';
    process.env.COBALT_URL = 'https://cobalt.example.com';
    delete process.env.MEDIA_PROXY_ENABLED;

    globalThis.fetch = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({ status: 'tunnel', url: 'https://cobalt.example.com/tunnel?id=priv1', filename: 'priv.mp4' }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      ),
    ) as typeof fetch;

    const resp = await handleResolveRequest(
      makeResolveReq({ url: 'https://www.instagram.com/reel/tunnel1/', permissionConfirmed: true }, '203.0.113.21'),
    );
    expect(resp.status).toBe(422);
    expect(((await resp.json()) as { error: { code: string } }).error.code).toBe('MEDIA_PROXY_DISABLED');
  });

  it('handles Cobalt local-processing honestly: blocks tunneled streams when proxy is off and allows direct streams', async () => {
    process.env.SERVER_PROCESSING_ENABLED = 'true';
    process.env.COBALT_ENABLED = 'true';
    process.env.COBALT_URL = 'https://cobalt.example.com';
    delete process.env.MEDIA_PROXY_ENABLED;

    globalThis.fetch = vi.fn().mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          status: 'local-processing',
          type: 'merge',
          service: 'instagram',
          tunnel: ['https://cobalt.example.com/tunnel?id=v1', 'https://cobalt.example.com/tunnel?id=a1'],
          output: { type: 'video/mp4', filename: 'merged.mp4' },
        }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      ),
    ) as typeof fetch;

    const blockedTunnel = await handleResolveRequest(
      makeResolveReq({ url: 'https://www.instagram.com/reel/lp1/', permissionConfirmed: true }, '203.0.113.22'),
    );
    expect(blockedTunnel.status).toBe(422);
    expect(((await blockedTunnel.json()) as { error: { code: string } }).error.code).toBe('MEDIA_PROXY_DISABLED');

    globalThis.fetch = vi.fn().mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          status: 'local-processing',
          type: 'merge',
          service: 'instagram',
          tunnel: ['https://cdn.example.net/v1.mp4', 'https://cdn.example.net/a1.m4a'],
          output: { type: 'video/mp4', filename: 'merged.mp4' },
        }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      ),
    ) as typeof fetch;

    const directLp = await handleResolveRequest(
      makeResolveReq({ url: 'https://www.instagram.com/reel/lp2/', permissionConfirmed: true }, '203.0.113.23'),
    );
    expect(directLp.status).toBe(200);
    const data = (await directLp.json()) as {
      deliveryMode: string;
      localProcessing: { requiresTunnel: boolean; streams: Array<{ url: string; isTunnel: boolean }> };
    };
    expect(data.deliveryMode).toBe('client-processing');
    expect(data.localProcessing.requiresTunnel).toBe(false);
    expect(data.localProcessing.streams).toHaveLength(2);
    expect(data.localProcessing.streams.every(s => !s.isTunnel)).toBe(true);
  });
});

describe('V11 Mode 1 Direct Source orchestrator & security validation', () => {
  it('strips tracking parameters while keeping media identifiers', () => {
    expect(
      stripTrackingParams('https://cdn.example.com/clip.mp4?v=123&utm_source=test&igsh=abc&fbclid=xyz&si=q#hash'),
    ).toBe('https://cdn.example.com/clip.mp4?v=123');
  });

  it('validates safe HTTPS media URLs and blocks private IPs, credentials, custom ports, and executables', () => {
    const ok = validateDirectMediaUrl('https://cdn.vidload-demo.test/media/sample.mp4?utm_source=x');
    expect(ok.valid).toBe(true);
    if (ok.valid) {
      expect(ok.mediaType).toBe('video');
      expect(ok.mime).toBe('video/mp4');
      expect(ok.normalizedUrl).toBe('https://cdn.vidload-demo.test/media/sample.mp4');
    }

    const rejected = [
      'http://cdn.example.com/video.mp4',
      'javascript:alert(1)',
      'https://user:pass@cdn.example.com/video.mp4',
      'https://cdn.example.com:8443/video.mp4',
      'https://127.0.0.1/video.mp4',
      'https://10.0.0.5/video.mp4',
      'https://192.168.1.2/video.mp4',
      'https://169.254.169.254/latest/meta-data/a.mp4',
      'https://localhost/video.mp4',
      'https://[::1]/video.mp4',
      'https://cdn.example.com/malware.exe',
      'https://cdn.example.com/install.apk',
      'https://cdn.example.com/page.html',
      'https://cdn.example.com/script.js',
      'https://cdn.example.com/image.svg',
    ];
    for (const url of rejected) {
      expect(validateDirectMediaUrl(url).valid, url).toBe(false);
    }
  });

  const testMessages = {
    serviceUnavailable: 'Service unavailable.',
    rateLimited: 'Too many requests.',
    timeout: 'Timed out.',
    network: 'Network error.',
    invalidUrl: 'Invalid URL.',
    generic: 'Error.',
  };

  it('resolves Mode 1 Direct Source locally with ZERO server fetch calls', async () => {
    const fetchSpy = vi.fn();
    globalThis.fetch = fetchSpy as unknown as typeof fetch;
    const out = await orchestrateUrl({
      rawUrl: 'https://cdn.vidload-demo.test/demo/clip.mp4?utm_source=share',
      videoQuality: 'max',
      downloadMode: 'auto',
      messages: testMessages,
      signal: new AbortController().signal,
    });
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(out.ok).toBe(true);
    if (out.ok) {
      expect(out.mode).toBe('direct-source');
      expect(out.result.engine).toBe('direct-browser');
      expect(out.result.deliveryMode).toBe('direct-source');
      expect(out.result.formats[0].method).toBe('direct-source');
      expect(out.result.measurements.sourceBytes).toBe(0);
    }
    expect(getDownloadModeLabel('direct-source')).toContain('0 B');
    expect(detectPlatform('https://www.instagram.com/reel/abc/').platform).toBe('instagram');
    expect(detectPlatform('https://youtu.be/abcdefghijk').platform).toBe('youtube');
  });

  it('routes YouTube links locally without server calls and rejects invalid URLs', async () => {
    const fetchSpy = vi.fn();
    globalThis.fetch = fetchSpy as unknown as typeof fetch;
    const yt = await orchestrateUrl({
      rawUrl: 'https://youtu.be/abcdefghijk',
      videoQuality: 'max',
      downloadMode: 'auto',
      messages: testMessages,
      signal: new AbortController().signal,
    });
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(yt.ok).toBe(false);

    const bad = await orchestrateUrl({
      rawUrl: 'not-a-url',
      videoQuality: 'max',
      downloadMode: 'auto',
      messages: testMessages,
      signal: new AbortController().signal,
    });
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(bad.ok).toBe(false);
  });
});

describe('V11 device capabilities, privacy-safe metrics, and CSP headers', () => {
  it('returns conservative SSR-safe device capabilities', () => {
    const caps = detectDeviceCapabilities({ mobileMaxBytes: 120 * 1024 * 1024, desktopMaxBytes: 300 * 1024 * 1024 });
    expect(caps.maxConcurrentJobs).toBe(1);
    expect(caps.maxRecommendedFileBytes).toBeGreaterThanOrEqual(120 * 1024 * 1024);
    expect(formatMegabytes(150 * 1024 * 1024)).toBe('150 MB');
  });

  it('records privacy-safe metrics without storing raw URLs or tokens', () => {
    recordV11Metric({ type: 'attempt' });
    recordV11Metric({ type: 'direct_source_resolution', estimatedBytesSaved: 8_000_000 });
    recordV11Metric({ type: 'client_processing_attempt' });
    recordV11Metric({ type: 'client_processing_success', durationMs: 420 });
    recordV11Metric({ type: 'download_start' });
    const snap = getV11MetricsSnapshot();
    expect(snap.totalAttempts).toBe(1);
    expect(snap.directSourceResolutions).toBe(1);
    expect(snap.clientProcessingAttempts).toBe(1);
    expect(snap.clientProcessingSuccesses).toBe(1);
    expect(snap.downloadStarts).toBe(1);
    expect(snap.lastProcessingDurationMs).toBe(420);
    expect(snap.estimatedServerBytesSaved).toBe(8_000_000);
    expect(snap.measuredServerBytes).toBe(0);
    expect(JSON.stringify(snap)).not.toContain('http');
  });

  it('enables single-threaded WASM CSP without global COOP/COEP headers', async () => {
    const src = await readFile('apps/web/next.config.ts', 'utf8');
    expect(src).toContain("'wasm-unsafe-eval'");
    expect(src).toContain("worker-src 'self' blob:");
    expect(src).toContain('blob:');
    expect(src).not.toContain('Cross-Origin-Embedder-Policy');
    expect(src).not.toContain('Cross-Origin-Opener-Policy');
  });
});
