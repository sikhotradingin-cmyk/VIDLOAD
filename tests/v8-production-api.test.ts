import { describe, expect, it } from 'vitest';
import { locales } from '@vidload/shared';
import { GET as healthGet } from '../apps/web/app/api/health/route.js';
import { POST as resolvePost } from '../apps/web/app/api/v1/resolve/route.js';
import { classifyFetchException, safeParseApiResponse, type ClientErrorMessages } from '../apps/web/app/lib/api-client.js';
import { TRANSLATIONS } from '../apps/web/app/lib/i18n.js';

const MSG: ClientErrorMessages = {
  serviceUnavailable: 'Service temporarily unavailable.',
  rateLimited: 'Too many requests.',
  timeout: 'Request timed out.',
  network: 'Network error.',
  invalidUrl: 'Invalid HTTPS URL.',
  generic: 'Could not complete request.',
};

describe('V8.0 bulletproof API response parsing & error handling', () => {
  it('handles Vercel 502 plain-text edge error without throwing Unexpected token', async () => {
    const resp = new Response('An error occurred with this application.\nDNS_HOSTNAME_NOT_FOUND', {
      status: 502,
      headers: { 'content-type': 'text/plain; charset=utf-8', 'x-request-id': 'abc123def456' },
    });
    const parsed = await safeParseApiResponse(resp, MSG);
    expect(parsed.ok).toBe(false);
    if (!parsed.ok) {
      expect(parsed.code).toBe('SERVICE_UNAVAILABLE');
      expect(parsed.message).toContain('Service temporarily unavailable.');
      expect(parsed.message).toContain('(Ref: abc123def456)');
      expect(parsed.message).not.toContain('Unexpected token');
      expect(parsed.message).not.toContain('DNS_HOSTNAME_NOT_FOUND');
    }
  });

  it.each([400, 401, 403, 404, 422, 429, 500, 502, 503, 504])(
    'handles HTML non-JSON HTTP %i error cleanly',
    async status => {
      const resp = new Response('<html><body><h1>Gateway Error</h1></body></html>', {
        status,
        headers: { 'content-type': 'text/html' },
      });
      const parsed = await safeParseApiResponse(resp, MSG);
      expect(parsed.ok).toBe(false);
      if (!parsed.ok) {
        expect(parsed.status).toBe(status);
        expect(parsed.message).not.toContain('<html');
      }
    },
  );

  it('handles empty body, invalid JSON on 200, and valid structured API error JSON', async () => {
    const empty = await safeParseApiResponse(new Response('', { status: 500 }), MSG);
    expect(empty.ok).toBe(false);

    const badJsonOk = await safeParseApiResponse(
      new Response('not-json', { status: 200, headers: { 'content-type': 'application/json' } }),
      MSG,
    );
    expect(badJsonOk.ok).toBe(false);

    const structured = await safeParseApiResponse(
      new Response(
        JSON.stringify({ error: { code: 'INTEGRATION_BLOCKED', message: 'Temporarily disabled.', requestId: 'req999888' } }),
        { status: 422, headers: { 'content-type': 'application/json' } },
      ),
      MSG,
    );
    expect(structured.ok).toBe(false);
    if (!structured.ok) {
      expect(structured.code).toBe('INTEGRATION_BLOCKED');
      expect(structured.message).toBe('Temporarily disabled. (Ref: req999888)');
    }
  });

  it('classifies timeout and offline network exceptions cleanly', () => {
    const timeoutErr = new Error('aborted');
    timeoutErr.name = 'AbortError';
    expect(classifyFetchException(timeoutErr, MSG).code).toBe('TIMEOUT');
    expect(classifyFetchException(new TypeError('Failed to fetch'), MSG).code).toBe('NETWORK_ERROR');
  });
});

describe('V8.0 built-in Next.js App Router API routes (fail-closed without Cobalt)', () => {
  it('returns structured 200 JSON from GET /api/health with X-Request-Id', async () => {
    const resp = await healthGet();
    expect(resp.status).toBe(200);
    expect(resp.headers.get('content-type')).toContain('application/json');
    expect(resp.headers.get('x-request-id')).toMatch(/^[a-z0-9-]{6,32}$/);
    const json = (await resp.json()) as { status: string; mode: string; productionReady: boolean; cobalt: { configured: boolean } };
    expect(json.status).toBe('ok');
    expect(json.mode).toBe('vercel-nextjs-fail-closed');
    expect(json.productionReady).toBe(false);
    expect(json.cobalt.configured).toBe(false);
  });

  it('handles malformed JSON, social links, and local fixture links cleanly on POST /api/v1/resolve', async () => {
    const bad = await resolvePost(
      new Request('https://vidload.in/api/v1/resolve/', { method: 'POST', body: '{bad-json' }),
    );
    expect(bad.status).toBe(400);
    expect((await bad.json()).error.code).toBe('INVALID_REQUEST');

    const ig = await resolvePost(
      new Request('https://vidload.in/api/v1/resolve/', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ url: 'https://www.instagram.com/reel/abc/', permissionConfirmed: true }),
      }),
    );
    expect(ig.status).toBe(422);
    const igJson = (await ig.json()) as { error: { code: string; requestId: string } };
    expect(igJson.error.code).toBe('INTEGRATION_BLOCKED');
    expect(igJson.error.requestId).toBeTruthy();

    const fixture = await resolvePost(
      new Request('https://vidload.in/api/v1/resolve/', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ url: 'https://media.vidload.test/media/original.mp4', permissionConfirmed: true }),
      }),
    );
    expect(fixture.status).toBe(422);
    expect((await fixture.json()).error.code).toBe('INTEGRATION_BLOCKED');
  });
});

describe('V8.0 complete 15-locale i18n and JSON-LD validation', () => {
  it('defines localized consumer UI, errors, and YouTube guide strings for all 15 locales', () => {
    for (const loc of locales) {
      const t = TRANSLATIONS[loc];
      expect(t.waitingLabel.length).toBeGreaterThan(0);
      expect(t.stepsTitle.length).toBeGreaterThan(0);
      expect(t.faqTitle.length).toBeGreaterThan(0);
      expect(t.errServiceUnavailable.length).toBeGreaterThan(0);
      expect(t.statusPending.length).toBeGreaterThan(0);
      expect(t.ytStudioBtn.length).toBeGreaterThan(0);
      expect(t.ytTakeoutBtn.length).toBeGreaterThan(0);
      if (loc === 'ar' || loc === 'ur') {
        expect(t.dir).toBe('rtl');
        expect(t.stepsTitle).not.toBe(TRANSLATIONS.en.stepsTitle);
        expect(t.faq1Q).not.toBe(TRANSLATIONS.en.faq1Q);
        expect(t.errServiceUnavailable).not.toBe(TRANSLATIONS.en.errServiceUnavailable);
      }
    }
  });

  it('keeps JSON-LD escaping logic valid and free of fake ratings/reviews', async () => {
    const { readFile } = await import('node:fs/promises');
    const src = await readFile('apps/web/app/components/json-ld.tsx', 'utf8');
    expect(src).toContain('https://schema.org');
    expect(src).toContain("replace(/</g, '\\\\u003c')");
    expect(src).not.toContain('aggregateRating');
    expect(src).not.toContain('reviewCount');
    const sample = {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: 'VIDLOAD <test>',
      url: 'https://vidload.in/ar/',
      inLanguage: 'ar',
    };
    const reparsed = JSON.parse(JSON.stringify(sample).replace(/</g, '\\u003c')) as Record<string, unknown>;
    expect(reparsed['@type']).toBe('WebPage');
    expect(reparsed.name).toBe('VIDLOAD <test>');
  });
});
