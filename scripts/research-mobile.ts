import { resolve } from 'node:path';
import { writeFile } from 'node:fs/promises';
process.env.PLAYWRIGHT_BROWSERS_PATH ??= resolve('.cache/ms-playwright');
const { chromium, devices } = await import('@playwright/test');
const browser = await chromium.launch(); const observations: object[] = [];
try {
  for (const [name, url] of [['indown','https://indown.io/en6'], ['fastdl','https://fastdl.app/en5IW'], ['savefrom','https://en1.savefrom.net/15xA/download-from-instagram']]) {
    const context = await browser.newContext({ ...devices['Pixel 7'] }); const page = await context.newPage();
    try {
      const response = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 20000 });
      await page.screenshot({ path: `docs/evidence/competitor-${name}-mobile.png`, fullPage: false, timeout: 5000 });
      observations.push({ name, url, status: response?.status(), finalUrl: page.url(), ...await page.evaluate(() => ({
        viewportWidth: innerWidth, documentWidth: document.documentElement.scrollWidth,
        visibleInputs: Array.from(document.querySelectorAll('input')).filter(x=>x.getBoundingClientRect().width>0).map(x=>({type:x.type,hasLabel:!!x.labels?.length,placeholder:x.placeholder})),
        adSlots: document.querySelectorAll('ins.adsbygoogle, iframe[src*="doubleclick"]').length,
        note: 'Read-only first viewport. No media submitted, ads clicked, logins, or challenges bypassed. Not a full usability or performance audit.'
      })) });
    } catch (e) { observations.push({ name, url, availability: e instanceof Error ? e.message.split('\n')[0] : String(e) }); }
    await context.close();
  }
} finally { await browser.close(); }
await writeFile('docs/evidence/competitor-mobile.json', JSON.stringify({ timestamp: new Date().toISOString(), observations }, null, 2)+'\n'); console.log(JSON.stringify(observations,null,2));
