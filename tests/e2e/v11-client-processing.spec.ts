import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';

const DIRECT_MP4_URL = 'https://cdn.vidload-demo.test/media/sample.mp4?utm_source=v11test';
const CORS_BLOCKED_MP4_URL = 'https://cdn.vidload-nocors.test/media/blocked.mp4';

test('V11 Mode 1 direct MP4 resolves with 0 server API/proxy calls and lazy video preload=none', async ({ page }) => {
  const sampleBytes = await readFile('tests/fixtures/media/original.mp4');
  const apiCalls: string[] = [];
  const ffmpegCalls: string[] = [];

  page.on('request', req => {
    const u = req.url();
    if (u.includes('/api/v1/resolve') || u.includes('/api/v1/stream')) apiCalls.push(u);
    if (u.includes('ffmpeg') || u.endsWith('.wasm')) ffmpegCalls.push(u);
  });

  await page.route('https://cdn.vidload-demo.test/**', async route => {
    await route.fulfill({
      status: 200,
      headers: {
        'Content-Type': 'video/mp4',
        'Content-Length': String(sampleBytes.length),
        'Access-Control-Allow-Origin': '*',
      },
      body: sampleBytes,
    });
  });

  await page.goto('/');
  // Heavy FFmpeg/WASM assets MUST NOT load on initial page view
  expect(ffmpegCalls).toHaveLength(0);

  await page.getByLabel('Media URL', { exact: true }).fill(DIRECT_MP4_URL);
  await page.getByRole('button', { name: 'Download' }).click();

  await expect(page.getByRole('region', { name: 'Media result' })).toBeVisible();
  await expect(page.getByText(/Direct source · 0 B server proxy/i)).toBeVisible();

  const video = page.locator('video.preview-video');
  await expect(video).toBeVisible();
  expect(await video.getAttribute('preload')).toBe('none');
  expect(await video.getAttribute('autoplay')).toBeNull();
  expect(await video.getAttribute('controls')).not.toBeNull();
  expect(await video.getAttribute('playsinline')).not.toBeNull();

  // Strictly zero server API or proxy calls for Mode 1 Direct Source!
  expect(apiCalls).toHaveLength(0);
  // FFmpeg still NOT loaded until user explicitly chooses on-device processing!
  expect(ffmpegCalls).toHaveLength(0);
});

test('V11 CORS rejection is handled honestly without bypassing browser restrictions', async ({ page }) => {
  await page.route('https://cdn.vidload-nocors.test/**', async route => {
    await route.abort('failed');
  });

  await page.goto('/');
  await page.getByLabel('Media URL', { exact: true }).fill(CORS_BLOCKED_MP4_URL);
  await page.getByRole('button', { name: 'Download' }).click();

  await expect(page.getByText(/Direct source · 0 B server proxy/i)).toBeVisible();
  const processBtn = page.getByRole('button', { name: /Process on this device/i });
  await expect(processBtn).toBeVisible();
  await processBtn.click();

  // Honest CORS / network error surfaced cleanly without faking success
  await expect(page.locator('p.direct-note.error-note')).toBeVisible({ timeout: 10_000 });
  await expect(page.locator('p.direct-note.error-note')).toContainText(/cross-origin|CORS|blocked/i);
});

test('V11 invalid, unsupported, malformed API, slow+cancel, and timeout states recover cleanly', async ({ page }) => {
  await page.goto('/');

  // Unsupported URL (zero server call)
  const apiHits: string[] = [];
  page.on('request', req => {
    if (req.url().includes('/api/v1/resolve')) apiHits.push(req.url());
  });
  await page.getByLabel('Media URL', { exact: true }).fill('https://example.org/not-a-media-page');
  await page.getByRole('button', { name: 'Download' }).click();
  await expect(page.locator('.message.error')).toBeVisible();
  expect(apiHits).toHaveLength(0);

  // Malformed API JSON response on social link
  await page.route('**/api/v1/resolve/**', async route => {
    await route.fulfill({
      status: 502,
      headers: { 'Content-Type': 'text/plain', 'X-Request-Id': 'v11err1234' },
      body: 'An error occurred upstream',
    });
  });
  await page.getByLabel('Media URL', { exact: true }).fill('https://www.instagram.com/reel/v11badjson/');
  await page.getByRole('button', { name: 'Download' }).click();
  await expect(page.locator('.message.error')).toContainText('Ref: v11err1234');
  await expect(page.locator('.message.error')).not.toContainText('Unexpected token');

  // Slow API response + Cancel button
  await page.unroute('**/api/v1/resolve/**');
  await page.route('**/api/v1/resolve/**', async route => {
    await new Promise(r => setTimeout(r, 8000));
    await route.fulfill({ status: 504, contentType: 'text/plain', body: 'timeout' }).catch(() => {});
  });
  await page.getByLabel('Media URL', { exact: true }).fill('https://www.instagram.com/reel/v11slow/');
  await page.getByRole('button', { name: 'Download' }).click();
  const cancelBtn = page.getByRole('button', { name: 'Cancel' });
  await expect(cancelBtn).toBeVisible();
  await cancelBtn.click();
  await expect(cancelBtn).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Download' })).toBeEnabled();
});

test('V11 on-device studio drawer opens on homepage and is ready on YouTube Creator Guide', async ({ page }) => {
  await page.goto('/');
  const toggle = page.getByRole('button', { name: /Process your own video on this device/i });
  await expect(toggle).toBeVisible();
  await toggle.click();

  const fileInput = page.locator('input[type="file"]').first();
  await expect(fileInput).toBeAttached();
  await fileInput.setInputFiles('tests/fixtures/media/original.mp4');
  await expect(page.getByText('original.mp4')).toBeVisible();

  // Verify zero horizontal overflow after opening studio
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);

  // YouTube Creator Guide opens studio directly for creator's own downloads
  await page.goto('/youtube-creator-download-guide/');
  await expect(page.getByRole('link', { name: /Open YouTube Studio/i })).toBeVisible();
  await expect(page.locator('input[type="file"]').first()).toBeAttached();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
});
