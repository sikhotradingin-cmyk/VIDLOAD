import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
test('original media resolves, previews, and actually downloads', async ({ page }, info) => {
  await page.goto('/'); await expect(page.getByRole('heading', { level: 1 })).toHaveText('Paste. Download.Enjoy.');
  await page.getByRole('button', { name: /Use VIDLOAD sample/ }).click();
  await expect(page.getByRole('button', { name: 'Check media' })).toBeEnabled();
  await page.getByRole('button', { name: 'Check media' }).click();
  await expect(page.getByRole('region', { name: 'Media result' })).toBeVisible();
  await expect(page.getByRole('img', { name: /Preview/ })).toBeVisible();
  expect(await page.getByRole('img', { name: /Preview/ }).evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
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
  const downloadPromise = page.waitForEvent('download'); await page.getByRole('link', { name: 'Download MP4' }).click();
  const download = await downloadPromise; expect(download.suggestedFilename()).toBe('vidload-original.mp4');
  const file = await download.path(); expect(file).toBeTruthy(); expect((await readFile(file!)).equals(await readFile('tests/fixtures/media/original.mp4'))).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({ path: `docs/evidence/${info.project.name}.png`, fullPage: true });
});
test('blocked integrations, clear control, and permission state are truthful', async ({ page }) => {
  await page.goto('/'); await expect(page.getByRole('button', { name: 'Check media' })).toBeDisabled();
  await page.getByLabel('Media URL', { exact: true }).fill('https://instagram.com/reel/test/');
  await page.getByRole('checkbox').check(); await page.getByRole('button', { name: 'Check media' }).click();
  await expect(page.getByRole('alert').filter({ hasText: 'requires a verified official integration' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Download MP4' })).toHaveCount(0);
  await page.getByLabel('Media URL', { exact: true }).fill('https://www.snapchat.com/spotlight/test_spotlight_1');
  await page.getByRole('button', { name: 'Check media' }).click();
  await expect(page.getByRole('alert').filter({ hasText: 'Snap Public Profile API allowlist approval' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Download MP4' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Clear URL' }).click(); await expect(page.getByLabel('Media URL', { exact: true })).toHaveValue('');
});
test('staging SEO controls and unpublished routes', async ({ page, request }) => {
  const response = await page.goto('/?url=private'); expect(response?.headers()['x-robots-tag']).toContain('noindex');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://vidload.in/');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  expect((await request.get('/instagram/video/')).status()).toBe(404);
  for (const path of ['/about/', '/contact/', '/privacy/', '/privacy-policy/', '/terms/', '/terms-of-service/', '/copyright/', '/disclaimer/', '/faq/', '/instagram-reels-downloader/', '/instagram-video-downloader/', '/facebook-video-downloader/', '/snapchat-video-downloader/', '/youtube-creator-download-guide/', '/es/', '/ar/', '/ur/', '/llms.txt']) {
    expect((await request.get(path)).status()).toBe(200);
  }
  await page.goto('/ar/');
  await expect(page.locator('[dir="rtl"]').first()).toBeVisible();
  expect(await (await request.get('/robots.txt')).text()).toContain('Disallow: /');
  expect(await (await request.get('/sitemap.xml')).text()).not.toContain('<loc>');
});
test('expired direct delivery action is removed with recovery instructions', async ({ page }) => {
  await page.clock.install(); await page.goto('/'); await page.getByRole('button', { name: /Use VIDLOAD sample/ }).click();
  await page.getByRole('button', { name: 'Check media' }).click(); await expect(page.getByRole('link', { name: 'Download MP4' })).toBeVisible();
  await page.clock.fastForward(61000); await expect(page.getByText('Link expired. Check media again for a new link.')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Download MP4' })).toHaveCount(0);
});
