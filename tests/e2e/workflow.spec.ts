import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

const SAMPLE_URL = 'https://media.vidload.test/media/original.mp4';

test('frictionless V6 homepage resolves, previews, and downloads original media without checkbox', async ({ page }, info) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Download videos');
  // No mandatory checkbox, no dev banner, no Cobalt badge, no sample fixture button on consumer home
  await expect(page.getByRole('checkbox')).toHaveCount(0);
  await expect(page.getByText(/Use VIDLOAD sample/i)).toHaveCount(0);
  await expect(page.getByText(/Cobalt 11\.7\.1/i)).toHaveCount(0);
  await expect(page.getByText(/V5\.0 GLOBAL RELEASE/i)).toHaveCount(0);
  // Platform icons rendered inside platform tabs
  await expect(page.locator('.platform-tab svg.plat-icon')).toHaveCount(5);

  await page.getByLabel('Media URL', { exact: true }).fill(SAMPLE_URL);
  const submitBtn = page.getByRole('button', { name: 'Download' });
  await expect(submitBtn).toBeEnabled();
  await submitBtn.click();

  await expect(page.getByRole('region', { name: 'Media result' })).toBeVisible();
  await expect(page.locator('video.preview-video')).toBeVisible();
  const videoMeta = await page.locator('video.preview-video').evaluate(async (video: HTMLVideoElement) => {
    if (video.readyState < 1) {
      await new Promise<void>((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('video metadata timeout')), 5000);
        video.addEventListener('loadedmetadata', () => { clearTimeout(timer); resolve(); }, { once: true });
        video.addEventListener('error', () => { clearTimeout(timer); reject(new Error('video load error')); }, { once: true });
      });
    }
    return { readyState: video.readyState, duration: video.duration, videoWidth: video.videoWidth, videoHeight: video.videoHeight, paused: video.paused };
  });
  expect(videoMeta.readyState).toBeGreaterThanOrEqual(1);
  expect(videoMeta.duration).toBeGreaterThan(1.5);
  expect(videoMeta.duration).toBeLessThan(3.0);
  expect(videoMeta.videoWidth).toBe(640);
  expect(videoMeta.videoHeight).toBe(360);
  expect(videoMeta.paused).toBe(true);

  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('link', { name: /Download MP4/i }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('vidload-original.mp4');
  const file = await download.path();
  expect(file).toBeTruthy();
  expect((await readFile(file!)).equals(await readFile('tests/fixtures/media/original.mp4'))).toBe(true);

  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
  await page.screenshot({ path: `docs/evidence/${info.project.name}.png`, fullPage: true });
});

test('blocked integrations, clear control, invalid URLs, and YouTube guide are truthful', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Download' })).toBeDisabled();

  await page.getByLabel('Media URL', { exact: true }).fill('https://instagram.com/reel/test/');
  await page.getByRole('button', { name: 'Download' }).click();
  await expect(page.getByRole('alert').filter({ hasText: 'requires a verified official integration' })).toBeVisible();
  await expect(page.getByRole('link', { name: /Download MP4/i })).toHaveCount(0);

  await page.getByLabel('Media URL', { exact: true }).fill('https://www.snapchat.com/spotlight/test_spotlight_1');
  await page.getByRole('button', { name: 'Download' }).click();
  await expect(page.getByRole('alert').filter({ hasText: 'Snap Public Profile API allowlist approval' })).toBeVisible();
  await expect(page.getByRole('link', { name: /Download MP4/i })).toHaveCount(0);

  await page.getByRole('button', { name: 'Clear URL' }).click();
  await expect(page.getByLabel('Media URL', { exact: true })).toHaveValue('');

  await page.goto('/youtube-creator-download-guide/');
  await expect(page.getByRole('link', { name: /Open YouTube Studio/i })).toBeVisible();
  await expect(page.getByRole('link', { name: /Open Google Takeout/i })).toBeVisible();
  await expect(page.getByLabel('Media URL', { exact: true })).toHaveCount(0);
});

test('staging SEO controls, root html lang/dir across locales, and unpublished routes', async ({ page, request }) => {
  const response = await page.goto('/?url=private');
  expect(response?.headers()['x-robots-tag']).toContain('noindex');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://vidload.in/');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');

  expect((await request.get('/instagram/video/')).status()).toBe(404);
  for (const path of [
    '/about/', '/contact/', '/privacy/', '/privacy-policy/', '/terms/', '/terms-of-service/',
    '/copyright/', '/disclaimer/', '/faq/', '/instagram-reels-downloader/', '/instagram-video-downloader/',
    '/facebook-video-downloader/', '/snapchat-video-downloader/', '/youtube-creator-download-guide/',
    '/es/', '/ar/', '/ur/', '/llms.txt', '/dev-lab/',
  ]) {
    expect((await request.get(path)).status()).toBe(200);
  }

  await page.goto('/ar/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

  await page.goto('/ur/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ur');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

  await page.goto('/es/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');

  expect(await (await request.get('/robots.txt')).text()).toContain('Disallow: /');
  expect(await (await request.get('/sitemap.xml')).text()).not.toContain('<loc>');
});

test('zero horizontal overflow across all 8 target viewports', async ({ page }) => {
  for (const width of [320, 360, 390, 430, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/');
    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(overflow.scrollWidth, `overflow at ${width}px`).toBeLessThanOrEqual(overflow.innerWidth + 1);
  }
});

test('expired direct delivery action is removed with recovery instructions', async ({ page }) => {
  await page.clock.install();
  await page.goto('/');
  await page.getByLabel('Media URL', { exact: true }).fill(SAMPLE_URL);
  await page.getByRole('button', { name: 'Download' }).click();
  await expect(page.getByRole('link', { name: /Download MP4/i })).toBeVisible();
  await page.clock.fastForward(61000);
  await expect(page.getByText(/Download link expired/i)).toBeVisible();
  await expect(page.getByRole('link', { name: /Download MP4/i })).toHaveCount(0);
});
