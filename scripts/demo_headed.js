const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const DEMO_URL = process.env.DEMO_URL || 'https://bidcraft-pro-demo.vercel.app';
const OUT_DIR = path.join(process.cwd(), 'artifacts');
fs.mkdirSync(OUT_DIR, { recursive: true });
const INJECT = fs.readFileSync(path.join(__dirname, 'inject.js'), 'utf8');
const TIMELINE = [];
const START = Date.now();
function mark(text, ms) {
  const s = Date.now() - START;
  TIMELINE.push({ text, startMs: s, endMs: s + ms });
}

function fail(err) {
  const text = err && err.stack ? err.stack : String(err);
  console.error(text);
  try { fs.writeFileSync(path.join(OUT_DIR, 'error.txt'), text); } catch (e) {}
  try { fs.writeFileSync('/tmp/demo_timeline.json', JSON.stringify(TIMELINE)); } catch (e) {}
  process.exit(1);
}

(async () => {
  console.log('Starting browser');
  const browser = await chromium.launch({
    headless: false,
    args: ['--kiosk', '--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'],
  });
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    acceptDownloads: true,
  });
  const page = await context.newPage();
  await page.addInitScript(INJECT);

  async function caption(text, ms) {
    ms = ms || 1800;
    mark(text, ms);
    await page.evaluate((t) => window.bcCaption(t), text);
    await page.waitForTimeout(ms);
    await page.evaluate(() => window.bcCaptionHide());
  }

  console.log('Intro');
  await page.goto(DEMO_URL, { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(1200);
  await page.evaluate(() => window.bcCaption('BidCraft Pro - AI Bid Intelligence & Risk Auditor'));
  mark('BidCraft Pro - AI Bid Intelligence & Risk Auditor', 2200);
  await page.waitForTimeout(2200);
  await page.evaluate(() => window.bcCaptionHide());

  console.log('Dashboard');
  await page.goto(DEMO_URL + '/dashboard', { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(1200);
  await caption('Dashboard: live bid metrics, coverage and risk signals', 2200);
  await page.evaluate(() => window.bcZoom('main, [role="main"], #root > div'));
  await page.waitForTimeout(1200);
  await page.evaluate(() => window.bcZoomReset());
  await page.waitForTimeout(800);

  console.log('RFP');
  await page.goto(DEMO_URL + '/rfp', { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(1200);
  await caption('RFP Analyzer: requirements, source references and filters', 2200);
  const analyzeBtn = page.getByRole('button', { name: /analyze rfp/i }).first();
  const analyzeBox = await analyzeBtn.boundingBox().catch(() => null);
  if (analyzeBox) {
    await page.mouse.move(analyzeBox.x + analyzeBox.width / 2, analyzeBox.y + analyzeBox.height / 2, { steps: 20 });
    await page.waitForTimeout(300);
    await page.evaluate(() => window.bcZoom('button'));
    await page.waitForTimeout(500);
    await analyzeBtn.click().catch(() => {});
    await page.waitForTimeout(300);
    await page.evaluate(() => window.bcZoomReset());
  }
  await page.waitForTimeout(1500);

  console.log('ScopeGuard');
  await page.goto(DEMO_URL + '/scopeguard', { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(1200);
  await caption('ScopeGuard: gaps, clarifications and RFI generation', 2200);
  await page.waitForTimeout(1500);

  console.log('Estimator');
  await page.goto(DEMO_URL + '/estimator', { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(1200);
  await caption('Cost Estimator: pricing, margins and unpriced BESS requirement', 2400);
  await page.waitForTimeout(1500);

  console.log('Proposals');
  await page.goto(DEMO_URL + '/proposals', { waitUntil: 'networkidle', timeout: 60000 });
  await page.waitForTimeout(1200);
  await caption('Client Proposal: review and export to PDF', 2000);
  const exportBtn = page.getByRole('button', { name: /export client proposal/i }).first();
  const exportBox = await exportBtn.boundingBox().catch(() => null);
  if (exportBox) {
    await page.mouse.move(exportBox.x + exportBox.width / 2, exportBox.y + exportBox.height / 2, { steps: 20 });
    await page.waitForTimeout(400);
    await page.evaluate(() => window.bcZoom('button'));
    await page.waitForTimeout(700);
  }
  const [download] = await Promise.all([
    page.waitForEvent('download', { timeout: 15000 }).catch(() => null),
    exportBtn.click().catch(() => {}),
  ]);
  if (download) {
    await download.saveAs(path.join(OUT_DIR, 'proposal.pdf')).catch(() => {});
    await caption('PDF export downloaded in the browser demo', 2000);
  } else {
    await caption('Export action completed', 1800);
  }
  await page.evaluate(() => window.bcZoomReset());
  await page.waitForTimeout(1200);

  console.log('Outro');
  await page.evaluate(() => window.bcCaption('Fictional demo data only - no credentials or API keys'));
  mark('Fictional demo data only - no credentials or API keys', 2500);
  await page.waitForTimeout(2500);
  await page.evaluate(() => window.bcCaptionHide());

  fs.writeFileSync('/tmp/demo_timeline.json', JSON.stringify(TIMELINE));
  await context.close();
  await browser.close();
  console.log('Recording complete');
})().catch(fail);
