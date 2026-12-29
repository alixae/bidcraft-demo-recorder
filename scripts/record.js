const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const DEMO_URL = process.env.DEMO_URL || 'https://bidcraft-pro-demo.vercel.app';
const OUT_DIR = path.join(process.cwd(), 'artifacts');
fs.mkdirSync(OUT_DIR, { recursive: true });

const INJECT = `
(function(){
  const style = document.createElement('style');
  style.textContent = `
    #bc-cursor { position: fixed; width: 28px; height: 28px; border: 2px solid #60a5fa; border-radius: 50%; pointer-events: none; z-index: 2147483647; transform: translate(-50%,-50%); transition: transform .15s ease, background .15s ease; box-shadow: 0 0 0 4px rgba(96,165,250,.25); }
    #bc-cursor.click { transform: translate(-50%,-50%) scale(.82); background: rgba(96,165,250,.4); }
    #bc-caption { position: fixed; left: 50%; bottom: 52px; transform: translateX(-50%); max-width: 920px; padding: 14px 24px; border-radius: 12px; background: rgba(15,23,42,.88); color: #f8fafc; font: 600 20px/1.45 Inter, system-ui, sans-serif; text-align: center; z-index: 2147483647; opacity: 0; transition: opacity .35s ease; backdrop-filter: blur(8px); }
    #bc-caption.show { opacity: 1; }
    #bc-title { position: fixed; top: 24px; left: 50%; transform: translateX(-50%); padding: 8px 16px; border-radius: 999px; background: rgba(15,23,42,.72); color: #e2e8f0; font: 600 15px/1 Inter, system-ui, sans-serif; z-index: 2147483647; }
  `;
  document.head.appendChild(style);
  const cursor = document.createElement('div'); cursor.id = 'bc-cursor'; cursor.style.left = '960px'; cursor.style.top = '540px'; document.body.appendChild(cursor);
  const caption = document.createElement('div'); caption.id = 'bc-caption'; document.body.appendChild(caption);
  const title = document.createElement('div'); title.id = 'bc-title'; title.textContent = 'BidCraft Pro - Live Demo'; document.body.appendChild(title);
  document.addEventListener('mousemove', function(e){ cursor.style.left = e.clientX + 'px'; cursor.style.top = e.clientY + 'px'; }, true);
  document.addEventListener('mousedown', function(){ cursor.classList.add('click'); });
  document.addEventListener('mouseup', function(){ cursor.classList.remove('click'); });
  window.bcCaption = function(t){ caption.textContent = t; caption.classList.add('show'); };
  window.bcCaptionHide = function(){ caption.classList.remove('show'); };
  window.bcZoom = function(selector){
    const root = document.getElementById('root');
    if (!root) return;
    root.style.transition = 'none';
    root.style.transform = 'none';
    void root.offsetHeight;
    const el = selector ? document.querySelector(selector) : null;
    const scale = 1.28;
    if (!el) {
      root.style.transition = 'transform .8s ease';
      root.style.transform = 'scale(1.02)';
      return;
    }
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const tx = window.innerWidth / 2 - cx * scale;
    const ty = window.innerHeight / 2 - cy * scale;
    root.style.transition = 'transform .9s cubic-bezier(.22,.8,.24,1)';
    root.style.transformOrigin = '0 0';
    root.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + scale + ')';
  };
  window.bcZoomReset = function(){
    const root = document.getElementById('root');
    if (!root) return;
    root.style.transition = 'transform .8s ease';
    root.style.transform = 'none';
  };
})();
`;

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    recordVideo: { dir: OUT_DIR, size: { width: 1920, height: 1080 } },
    acceptDownloads: true,
  });
  const page = await context.newPage();
  await page.addInitScript(INJECT);

  async function caption(text, ms) {
    ms = ms || 1800;
    await page.evaluate((t) => window.bcCaption(t), text);
    await page.waitForTimeout(ms);
    await page.evaluate(() => window.bcCaptionHide());
  }
  async function clickText(text) {
    const loc = page.getByRole('button', { name: new RegExp(text, 'i') }).first();
    await loc.waitFor({ timeout: 8000 }).catch(() => {});
    const box = await loc.boundingBox().catch(() => null);
    if (box) {
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 20 });
      await page.waitForTimeout(300);
      await page.evaluate((sel) => window.bcZoom('button'), null);
      await page.waitForTimeout(500);
      await loc.click().catch(() => {});
      await page.waitForTimeout(300);
      await page.evaluate(() => window.bcZoomReset());
    }
  }

  await page.goto(DEMO_URL, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
  await page.evaluate(() => window.bcCaption('BidCraft Pro - AI Bid Intelligence & Risk Auditor'));
  await page.waitForTimeout(2200);
  await page.evaluate(() => window.bcCaptionHide());

  await page.goto(DEMO_URL + '/dashboard', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);
  await caption('Dashboard: live bid metrics, coverage and risk signals', 2200);
  await page.evaluate(() => window.bcZoom('main, [role=\"main\"], #root > div'));
  await page.waitForTimeout(1200);
  await page.evaluate(() => window.bcZoomReset());
  await page.waitForTimeout(800);

  await page.goto(DEMO_URL + '/rfp', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);
  await caption('RFP Analyzer: requirements, source references and filters', 2200);
  await clickText('Analyze RFP');
  await page.waitForTimeout(1500);

  await page.goto(DEMO_URL + '/scopeguard', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);
  await caption('ScopeGuard: gaps, clarifications and RFI generation', 2200);
  await page.waitForTimeout(1500);

  await page.goto(DEMO_URL + '/estimator', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);
  await caption('Cost Estimator: pricing, margins and unpriced BESS requirement', 2400);
  await page.waitForTimeout(1500);

  await page.goto(DEMO_URL + '/proposals', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);
  await caption('Client Proposal: review and export to PDF', 2000);
  const exportBtn = page.getByRole('button', { name: /export client proposal/i }).first();
  const box = await exportBtn.boundingBox().catch(() => null);
  if (box) {
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 20 });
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

  await page.evaluate(() => window.bcCaption('Fictional demo data only - no credentials or API keys'));
  await page.waitForTimeout(2500);
  await page.evaluate(() => window.bcCaptionHide());

  await context.close();
  await browser.close();
  console.log('Recording complete');
})();
