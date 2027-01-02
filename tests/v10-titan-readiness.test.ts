import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { locales } from '@vidload/shared';
import { handleHealthRequest, handleResolveRequest } from '../apps/web/app/lib/api-runtime.js';
import { TOOL_KEYS, TRANSLATIONS } from '../apps/web/app/lib/i18n.js';

const REPO_ROOT = process.cwd();
const PUBLIC_DIR = path.join(REPO_ROOT, 'apps', 'web', 'public');
const BRAND_DIR = path.join(PUBLIC_DIR, 'brand');
const APP_DIR = path.join(REPO_ROOT, 'apps', 'web', 'app');

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

const REQUIRED_PNGS: ReadonlyArray<{ file: string; width: number; height: number }> = [
  { file: 'favicon-16x16.png', width: 16, height: 16 },
  { file: 'favicon-32x32.png', width: 32, height: 32 },
  { file: 'favicon-48x48.png', width: 48, height: 48 },
  { file: 'favicon-96x96.png', width: 96, height: 96 },
  { file: 'apple-touch-icon.png', width: 180, height: 180 },
  { file: 'android-chrome-192x192.png', width: 192, height: 192 },
  { file: 'android-chrome-512x512.png', width: 512, height: 512 },
  { file: 'maskable-icon-512x512.png', width: 512, height: 512 },
  { file: 'og-image.png', width: 1200, height: 630 },
];

const REQUIRED_BRAND_SVGS = [
  'logo-compact.svg',
  'logo-full-dark.svg',
  'logo-full-light.svg',
  'logo-mono.svg',
  'symbol.svg',
] as const;

const FORBIDDEN_PUBLIC_TERMS = [
  '[OWNER',
  'OWNER PENDING',
  '(DRAFT)',
  'Live verification pending',
  'Lorem ipsum',
  'Pixel 7 Chromium',
  'local MVP',
  '60 seconds for the local sample',
] as const;

async function collectFiles(dir: string, skipDirNames: ReadonlySet<string>): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    if (skipDirNames.has(entry.name)) continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectFiles(fullPath, skipDirNames)));
    } else if (entry.isFile()) {
      files.push(fullPath);
    }
  }
  return files;
}

const originalEnv = { ...process.env };
const originalFetch = globalThis.fetch;

afterEach(() => {
  vi.restoreAllMocks();
  globalThis.fetch = originalFetch;
  for (const key of Object.keys(process.env)) {
    if (!(key in originalEnv)) {
      delete process.env[key];
    }
  }
  Object.assign(process.env, originalEnv);
  vi.resetModules();
});

describe('V10.0 brand and favicon package integrity', () => {
  it.each(REQUIRED_PNGS)(
    'validates $file exists, is non-empty, has PNG signature, and exact IHDR dimensions $width×$height',
    async ({ file, width, height }) => {
      const fullPath = path.join(PUBLIC_DIR, file);
      const info = await stat(fullPath);
      expect(info.size).toBeGreaterThan(0);

      const buf = await readFile(fullPath);
      expect(buf.length).toBeGreaterThanOrEqual(24);
      expect(buf.subarray(0, 8).equals(PNG_SIGNATURE)).toBe(true);
      expect(buf.subarray(12, 16).toString('ascii')).toBe('IHDR');
      expect(buf.readUInt32BE(16)).toBe(width);
      expect(buf.readUInt32BE(20)).toBe(height);
    },
  );

  it('validates favicon.ico has a valid multi-size ICO header with at least 3 images', async () => {
    const icoPath = path.join(PUBLIC_DIR, 'favicon.ico');
    const info = await stat(icoPath);
    expect(info.size).toBeGreaterThan(0);

    const buf = await readFile(icoPath);
    expect(buf.length).toBeGreaterThanOrEqual(6);
    const reserved = buf.readUInt16LE(0);
    const type = buf.readUInt16LE(2);
    const count = buf.readUInt16LE(4);
    expect(reserved).toBe(0);
    expect(type).toBe(1);
    expect(count).toBeGreaterThanOrEqual(3);
  });

  it('validates site.webmanifest is valid JSON with expected icons and metadata', async () => {
    const raw = await readFile(path.join(PUBLIC_DIR, 'site.webmanifest'), 'utf8');
    expect(raw.length).toBeGreaterThan(0);
    const parsed = JSON.parse(raw) as {
      short_name?: string;
      display?: string;
      icons?: Array<{ src: string; sizes?: string; purpose?: string }>;
    };
    expect(parsed.short_name).toBe('VIDLOAD');
    expect(parsed.display).toBe('standalone');
    expect(Array.isArray(parsed.icons)).toBe(true);
    expect(parsed.icons?.length).toBeGreaterThanOrEqual(3);
    for (const icon of parsed.icons ?? []) {
      const iconPath = path.join(PUBLIC_DIR, icon.src.replace(/^\//, ''));
      expect((await stat(iconPath)).size).toBeGreaterThan(0);
    }
  });

  it('validates all 5 brand SVGs and apps/web/app/icon.svg exist and contain SVG markup', async () => {
    const svgPaths = [
      ...REQUIRED_BRAND_SVGS.map(name => path.join(BRAND_DIR, name)),
      path.join(APP_DIR, 'icon.svg'),
    ];
    for (const svgPath of svgPaths) {
      const info = await stat(svgPath);
      expect(info.size).toBeGreaterThan(0);
      const content = await readFile(svgPath, 'utf8');
      expect(content).toContain('<svg');
      expect(content).toContain('</svg>');
    }
  });
});

describe('V10.0 manifest and SEO controls', () => {
  it('manifest() returns short_name, standalone display, and 192/512/maskable icon entries', async () => {
    const manifestPath = '../apps/web/app/manifest.js';
    const mod = (await import(/* @vite-ignore */ manifestPath)) as {
      default: () => {
        short_name?: string;
        display?: string;
        icons?: Array<{ sizes?: string; purpose?: string }>;
      };
    };
    const result = mod.default();
    expect(result.short_name).toBe('VIDLOAD');
    expect(result.display).toBe('standalone');
    const icons = result.icons ?? [];
    expect(icons.some(i => i.sizes === '192x192' && i.purpose === 'any')).toBe(true);
    expect(icons.some(i => i.sizes === '512x512' && i.purpose === 'any')).toBe(true);
    expect(icons.some(i => i.sizes === '512x512' && i.purpose === 'maskable')).toBe(true);
  });

  it('next.config.ts defines a permanent redirect from www.vidload.in to https://vidload.in', async () => {
    const src = await readFile(path.join(REPO_ROOT, 'apps', 'web', 'next.config.ts'), 'utf8');
    expect(src).toContain('www.vidload.in');
    expect(src).toContain('https://vidload.in/:path*');
    expect(src).toContain('permanent: true');

    const cfgPath = '../apps/web/next.config.js';
    const cfgMod = (await import(/* @vite-ignore */ cfgPath)) as {
      default: {
        redirects?: () => Promise<
          Array<{ has?: Array<{ type?: string; value?: string }>; destination?: string; permanent?: boolean }>
        >;
      };
    };
    expect(typeof cfgMod.default.redirects).toBe('function');
    const redirects = await cfgMod.default.redirects!();
    const wwwRedirect = redirects.find(r =>
      Array.isArray(r.has) && r.has.some(h => h.type === 'host' && h.value === 'www.vidload.in'),
    );
    expect(wwwRedirect).toBeDefined();
    expect(wwwRedirect?.destination).toBe('https://vidload.in/:path*');
    expect(wwwRedirect?.permanent).toBe(true);
  });

  it('robots.ts disallows /api/ and /dev-lab/ when ALLOW_INDEXING is enabled and blocks all when disabled', async () => {
    const src = await readFile(path.join(APP_DIR, 'robots.ts'), 'utf8');
    expect(src).toContain("['/api/', '/dev-lab/']");

    const robotsPath = '../apps/web/app/robots.js';
    delete process.env.NEXT_PUBLIC_ALLOW_INDEXING;
    vi.resetModules();
    const { default: robotsDisabled } = (await import(/* @vite-ignore */ robotsPath)) as {
      default: () => { rules: unknown; sitemap?: string };
    };
    expect(robotsDisabled().rules).toEqual({ userAgent: '*', disallow: '/' });

    process.env.NEXT_PUBLIC_ALLOW_INDEXING = 'true';
    vi.resetModules();
    const { default: robotsEnabled } = (await import(/* @vite-ignore */ robotsPath)) as {
      default: () => { rules: unknown; sitemap?: string };
    };
    const enabled = robotsEnabled();
    const rules = Array.isArray(enabled.rules) ? enabled.rules : [enabled.rules];
    expect(rules[0]).toMatchObject({ userAgent: '*', allow: '/', disallow: ['/api/', '/dev-lab/'] });
    expect(enabled.sitemap).toBe('https://vidload.in/sitemap.xml');
  });

  it('sitemap.ts excludes /contact/, /copyright/, and /dev-lab/', async () => {
    const src = await readFile(path.join(APP_DIR, 'sitemap.ts'), 'utf8');
    expect(src).not.toContain("'/contact/'");
    expect(src).not.toContain("'/copyright/'");
    expect(src).not.toContain("'/dev-lab/'");

    const sitemapPath = '../apps/web/app/sitemap.js';
    process.env.NEXT_PUBLIC_ALLOW_INDEXING = 'true';
    vi.resetModules();
    const { default: sitemapEnabled } = (await import(/* @vite-ignore */ sitemapPath)) as {
      default: () => Array<{ url: string }>;
    };
    const entries = sitemapEnabled();
    expect(entries.length).toBeGreaterThan(0);
    for (const entry of entries) {
      expect(entry.url).not.toContain('/contact/');
      expect(entry.url).not.toContain('/copyright/');
      expect(entry.url).not.toContain('/dev-lab/');
    }
  });
});

describe('V10.0 zero public placeholders and dev jargon', () => {
  it('scans all public (en) routes (excluding dev-lab) and llms.txt for forbidden strings', async () => {
    const enDir = path.join(APP_DIR, '(en)');
    const files = await collectFiles(enDir, new Set(['dev-lab']));
    files.push(path.join(APP_DIR, 'llms.txt', 'route.ts'));
    expect(files.length).toBeGreaterThan(0);

    const hits: string[] = [];
    for (const file of files) {
      const content = await readFile(file, 'utf8');
      for (const term of FORBIDDEN_PUBLIC_TERMS) {
        if (content.includes(term)) {
          hits.push(`${path.relative(REPO_ROOT, file)}: ${term}`);
        }
      }
    }
    expect(hits).toEqual([]);
  });
});

describe('V10.0 15-locale completeness', () => {
  const REQUIRED_KEYS = [
    'statusPending',
    'skipToContent',
    'languageLabel',
    'retryBtn',
    'refreshLinkBtn',
    'upToPrefix',
    'detectUnsupported',
    'detectInvalidUrl',
    'detectSample',
    'platformIgDesc',
    'platformFbDesc',
    'platformSnapDesc',
    'platformYtDesc',
    'footerAbout',
    'footerContact',
    'footerFaq',
    'footerPrivacy',
    'footerTerms',
    'footerCopyright',
    'footerDisclaimer',
    'footerYtGuide',
  ] as const;

  it('defines non-empty required UI, platform, footer, and toolTitle keys for all 15 locales', () => {
    expect(locales).toHaveLength(15);
    for (const loc of locales) {
      const t = TRANSLATIONS[loc];
      for (const key of REQUIRED_KEYS) {
        expect(t[key].trim().length, `${loc}.${key}`).toBeGreaterThan(0);
      }
      for (const tool of TOOL_KEYS) {
        const entry = t.toolTitles[tool];
        expect(entry.h1.trim().length, `${loc}.toolTitles.${tool}.h1`).toBeGreaterThan(0);
        expect(entry.sub.trim().length, `${loc}.toolTitles.${tool}.sub`).toBeGreaterThan(0);
        expect(entry.metaTitle.trim().length, `${loc}.toolTitles.${tool}.metaTitle`).toBeGreaterThan(0);
        expect(entry.metaDesc.trim().length, `${loc}.toolTitles.${tool}.metaDesc`).toBeGreaterThan(0);
      }
    }
  });

  it('marks ar and ur as RTL with localized footer, platform, and status strings distinct from English', () => {
    const en = TRANSLATIONS.en;
    for (const loc of ['ar', 'ur'] as const) {
      const t = TRANSLATIONS[loc];
      expect(t.dir).toBe('rtl');
      expect(t.statusPending).not.toBe(en.statusPending);
      expect(t.platformIgDesc).not.toBe(en.platformIgDesc);
      expect(t.platformFbDesc).not.toBe(en.platformFbDesc);
      expect(t.platformSnapDesc).not.toBe(en.platformSnapDesc);
      expect(t.footerAbout).not.toBe(en.footerAbout);
      expect(t.footerContact).not.toBe(en.footerContact);
      expect(t.footerFaq).not.toBe(en.footerFaq);
      expect(t.footerPrivacy).not.toBe(en.footerPrivacy);
      expect(t.footerTerms).not.toBe(en.footerTerms);
      expect(t.footerCopyright).not.toBe(en.footerCopyright);
      expect(t.footerDisclaimer).not.toBe(en.footerDisclaimer);
      expect(t.footerYtGuide).not.toBe(en.footerYtGuide);
    }
  });
});

describe('V10.0 API runtime contracts', () => {
  const makeResolveReq = (body: unknown, ip: string) =>
    new Request('https://vidload.in/api/v1/resolve/', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-forwarded-for': ip,
      },
      body: JSON.stringify(body),
    });

  it('handleHealthRequest() returns truthful fail-closed readiness when Cobalt is unconfigured', async () => {
    delete process.env.COBALT_ENABLED;
    delete process.env.COBALT_URL;

    const resp = await handleHealthRequest();
    expect(resp.status).toBe(200);
    const data = (await resp.json()) as {
      liveness: { ok: boolean };
      readiness: { ok: boolean };
      verifiedMedia: boolean;
      productionReady: boolean;
      providers: Array<{ platform: string; status: string }>;
    };
    expect(data.liveness.ok).toBe(true);
    expect(data.readiness.ok).toBe(false);
    expect(data.verifiedMedia).toBe(false);
    expect(data.productionReady).toBe(false);
    for (const platform of ['instagram', 'facebook', 'snapchat']) {
      const provider = data.providers.find(p => p.platform === platform);
      expect(provider?.status, platform).toBe('blocked');
    }
  });

  it('handleHealthRequest() keeps social providers blocked when Cobalt is configured but unreachable', async () => {
    process.env.COBALT_ENABLED = 'true';
    process.env.COBALT_URL = 'https://cobalt.example.com';
    globalThis.fetch = vi.fn().mockRejectedValue(new TypeError('connect ECONNREFUSED')) as typeof fetch;

    const resp = await handleHealthRequest();
    expect(resp.status).toBe(200);
    const data = (await resp.json()) as {
      liveness: { ok: boolean };
      readiness: { ok: boolean };
      verifiedMedia: boolean;
      productionReady: boolean;
      providers: Array<{ platform: string; status: string }>;
    };
    expect(data.liveness.ok).toBe(true);
    expect(data.readiness.ok).toBe(false);
    expect(data.verifiedMedia).toBe(false);
    expect(data.productionReady).toBe(false);
    for (const platform of ['instagram', 'facebook', 'snapchat']) {
      const provider = data.providers.find(p => p.platform === platform);
      expect(provider?.status, platform).toBe('blocked');
    }
  });

  it('handleResolveRequest() fails closed on social links when Cobalt is disabled and rejects unsafe URLs', async () => {
    delete process.env.COBALT_ENABLED;
    delete process.env.COBALT_URL;

    const blocked = await handleResolveRequest(
      makeResolveReq({ url: 'https://www.instagram.com/reel/Cxyz123/', permissionConfirmed: true }, '198.51.100.1'),
    );
    expect(blocked.status).toBe(422);
    expect(((await blocked.json()) as { error: { code: string } }).error.code).toBe('INTEGRATION_BLOCKED');

    const unsafeCases: ReadonlyArray<{ label: string; url: string; expectedCode: string }> = [
      { label: 'http scheme', url: 'http://www.instagram.com/reel/abc/', expectedCode: 'UNSAFE_DESTINATION' },
      { label: 'embedded credentials', url: 'https://user:pass@www.instagram.com/reel/abc/', expectedCode: 'UNSAFE_DESTINATION' },
      { label: 'private IP', url: 'https://192.168.1.10/video.mp4', expectedCode: 'UNSUPPORTED_PLATFORM' },
      { label: 'unsupported host', url: 'https://evil.example.org/video.mp4', expectedCode: 'UNSUPPORTED_PLATFORM' },
      { label: 'custom port', url: 'https://www.instagram.com:8443/reel/abc/', expectedCode: 'UNSAFE_DESTINATION' },
    ];

    for (let i = 0; i < unsafeCases.length; i++) {
      const tc = unsafeCases[i];
      const resp = await handleResolveRequest(
        makeResolveReq({ url: tc.url, permissionConfirmed: true }, `198.51.100.${i + 10}`),
      );
      expect(resp.status, tc.label).toBe(400);
      expect(((await resp.json()) as { error: { code: string } }).error.code, tc.label).toBe(tc.expectedCode);
    }
  });

  it('strips tracking params while preserving v= before forwarding to Cobalt', async () => {
    process.env.SERVER_PROCESSING_ENABLED = 'true';
    process.env.MEDIA_PROXY_ENABLED = 'true';
    process.env.COBALT_ENABLED = 'true';
    process.env.COBALT_URL = 'https://cobalt.example.com';
    process.env.VIDLOAD_DELIVERY_SECRET = 'test-secret-32-bytes-minimum-123456';

    let capturedUrl = '';
    const fetchMock = vi.fn().mockImplementation(async (_input: string | URL | Request, init?: RequestInit) => {
      const parsedBody = JSON.parse(String(init?.body ?? '{}')) as { url?: string };
      capturedUrl = parsedBody.url ?? '';
      return new Response(
        JSON.stringify({
          status: 'redirect',
          url: 'https://cdn-upstream.example.net/media/fb-clip.mp4',
          filename: 'fb-clip.mp4',
        }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      );
    });
    globalThis.fetch = fetchMock as typeof fetch;

    const resp = await handleResolveRequest(
      makeResolveReq(
        {
          url: 'https://www.facebook.com/watch/?v=987654321&utm_source=ig&igsh=stripme&fbclid=IwAR0strip&si=trackme#frag',
          permissionConfirmed: true,
        },
        '198.51.100.30',
      ),
    );
    expect(resp.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(capturedUrl).toBe('https://www.facebook.com/watch/?v=987654321');
    expect(capturedUrl).not.toContain('utm_source');
    expect(capturedUrl).not.toContain('igsh');
    expect(capturedUrl).not.toContain('fbclid');
    expect(capturedUrl).not.toContain('si=');
  });

  it('maps Cobalt picker response (photo + video + audio) to carousel with signed URLs and zero leaked upstream URLs', async () => {
    process.env.SERVER_PROCESSING_ENABLED = 'true';
    process.env.MEDIA_PROXY_ENABLED = 'true';
    process.env.COBALT_ENABLED = 'true';
    process.env.COBALT_URL = 'https://cobalt.example.com';
    process.env.VIDLOAD_DELIVERY_SECRET = 'test-secret-32-bytes-minimum-123456';

    const upstreamUrls = [
      'https://cdn-upstream.example.net/ig/photo-1.jpg',
      'https://cdn-upstream.example.net/ig/thumb-1.jpg',
      'https://cdn-upstream.example.net/ig/video-2.mp4',
      'https://cdn-upstream.example.net/ig/audio-track.mp3',
    ];

    globalThis.fetch = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          status: 'picker',
          picker: [
            { type: 'photo', url: upstreamUrls[0], thumb: upstreamUrls[1] },
            { type: 'video', url: upstreamUrls[2] },
          ],
          audio: upstreamUrls[3],
          audioFilename: 'carousel-audio.mp3',
        }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      ),
    ) as typeof fetch;

    const resp = await handleResolveRequest(
      makeResolveReq({ url: 'https://www.instagram.com/p/CAROUSEL123/', permissionConfirmed: true }, '198.51.100.40'),
    );
    expect(resp.status).toBe(200);
    const rawText = await resp.text();
    for (const leaked of upstreamUrls) {
      expect(rawText).not.toContain(leaked);
    }
    expect(rawText).not.toContain('cdn-upstream.example.net');

    const data = JSON.parse(rawText) as {
      mediaType: string;
      items: Array<{ mediaType: string; previewUrl: string; downloadUrl: string; thumbUrl?: string }>;
      formats: Array<{ mediaType: string; downloadUrl: string; previewUrl: string }>;
    };
    expect(data.mediaType).toBe('carousel');
    expect(data.items).toHaveLength(2);
    expect(data.items[0].mediaType).toBe('image');
    expect(data.items[1].mediaType).toBe('video');
    for (const item of data.items) {
      expect(item.previewUrl).toMatch(/^\/api\/v1\/stream\/s\?t=/);
      expect(item.downloadUrl).toMatch(/^\/api\/v1\/stream\/s\?t=/);
      if (item.thumbUrl) {
        expect(item.thumbUrl).toMatch(/^\/api\/v1\/stream\/s\?t=/);
      }
    }
    const audioFormat = data.formats.find(f => f.mediaType === 'audio');
    expect(audioFormat).toBeDefined();
    expect(audioFormat?.downloadUrl).toMatch(/^\/api\/v1\/stream\/s\?t=/);
    expect(audioFormat?.previewUrl).toMatch(/^\/api\/v1\/stream\/s\?t=/);
  });

  it('retries once on Cobalt HTTP 503 and succeeds on the subsequent 200 response', async () => {
    process.env.SERVER_PROCESSING_ENABLED = 'true';
    process.env.MEDIA_PROXY_ENABLED = 'true';
    process.env.COBALT_ENABLED = 'true';
    process.env.COBALT_URL = 'https://cobalt.example.com';
    process.env.VIDLOAD_DELIVERY_SECRET = 'test-secret-32-bytes-minimum-123456';

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response('Service Unavailable', { status: 503 }))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            status: 'tunnel',
            url: 'https://cobalt.example.com/tunnel?id=abc',
            filename: 'snap-spotlight.mp4',
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        ),
      );
    globalThis.fetch = fetchMock as typeof fetch;

    const resp = await handleResolveRequest(
      makeResolveReq({ url: 'https://www.snapchat.com/spotlight/xyz', permissionConfirmed: true }, '198.51.100.50'),
    );
    expect(resp.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    const data = (await resp.json()) as { formats: Array<{ downloadUrl: string; method: string }> };
    expect(data.formats[0].method).toBe('cobalt-stream');
    expect(data.formats[0].downloadUrl).toMatch(/^\/api\/v1\/stream\/s\?t=/);
  });
});
