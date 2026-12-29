const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const DEMO_URL = process.env.DEMO_URL || 'https://bidcraft-pro-demo.vercel.app';
const OUT_DIR = path.join(process.cwd(), 'artifacts');
fs.mkdirSync(OUT_DIR, { recursive: true });

(async () => {
  console.log('Starting browser');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    recordVideo: { dir: OUT_DIR, size: { width: 1920, height: 1080 } },
    acceptDownloads: true,
  });
  const page = await context.newPage();
  await page.goto(DEMO_URL, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(3000);
  await page.goto(DEMO_URL + '/dashboard', { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(3000);
  await page.goto(DEMO_URL + '/rfp', { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(3000);
  await page.goto(DEMO_URL + '/scopeguard', { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(3000);
  await page.goto(DEMO_URL + '/estimator', { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(3000);
  await page.goto(DEMO_URL + '/proposals', { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(3000);
  await context.close();
  await browser.close();
  console.log('Recording complete');
})().catch((err) => {
  console.error(err && err.stack ? err.stack : err);
  process.exit(1);
});
