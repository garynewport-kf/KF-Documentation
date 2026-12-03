// Runs the automated parts of the Hub browser test plan in an installed browser.
//
//   cd scripts\browser-checks
//   npm install
//   npm run chrome          (or: npm run edge)
//   $env:BASE_URL='http://localhost:4200'; node run-checks.js chrome
//
// The browser opens visibly with its own saved profile (.profile) and is attached over CDP.
// Windows authentication depends on browser and organisation policy. Results go to
// results\<browser>-<timestamp>.json/.md.
// Not covered: screen readers, data-dependent journeys (R1-R4), visual judgement of focus rings.

const { chromium } = require('playwright');
const AxeBuilder = require('@axe-core/playwright').default;
const fs = require('fs');
const { spawn } = require('child_process');
const path = require('path');

const channel = process.argv[2] || 'chrome';
const baseUrl = (process.env.BASE_URL || 'http://localhost:4200').replace(/\/$/, '');

const routes = [
  '/dashboard', '/quick-create', '/contact/search', '/company/search', '/property/search',
  '/activity/search', '/requirement/search', '/requirement/add', '/tenancy/search',
  '/referral/search', '/referral/add', '/pitch/search', '/pitch/add', '/instruction/search',
  '/instruction/add', '/report', '/marketingList/search', '/marketingList/add',
  '/notFound', '/noAccess'
];
const responsiveRoutes = ['/dashboard', '/contact/search', '/activity/search'];
const viewports = [1920, 1280, 960, 600];
const failureStatuses = [400, 401, 403, 404, 405, 408, 500, 503];

const results = { browser: channel, baseUrl, started: new Date().toISOString(), axe: {}, responsive: [], keyboard: {}, http: [], export: {}, console: {} };

async function go(page, route) {
  await page.goto(baseUrl + route, { waitUntil: 'domcontentloaded' }).catch(() => {});
  await page.waitForTimeout(3500);
  return new URL(page.url()).pathname;
}

(async () => {
  const exe = [
    channel === 'chrome' ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' : 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    channel === 'chrome' ? 'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe' : 'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'
  ].find(p => fs.existsSync(p));
  if (!exe) throw new Error(`Cannot find ${channel} executable`);
  const port = 9333;
  const child = spawn(exe, [`--remote-debugging-port=${port}`, `--user-data-dir=${path.join(__dirname, '.profile', channel)}`, '--no-first-run', '--no-default-browser-check', 'about:blank'], { stdio: 'ignore' });
  let browser;
  for (let i = 0; i < 30 && !browser; i++) {
    await new Promise(r => setTimeout(r, 1000));
    browser = await chromium.connectOverCDP(`http://127.0.0.1:${port}`).catch(() => null);
  }
  if (!browser) { child.kill(); throw new Error('Could not attach to the browser'); }
  const context = browser.contexts()[0];
  const page = context.pages()[0] || await context.newPage();
  results.version = browser.version();
  console.log(`Running in ${channel} ${results.version} against ${baseUrl}`);

  const errors = new Map();
  page.on('console', m => {
    if (m.type() === 'error') {
      const k = m.text().slice(0, 140);
      errors.set(k, (errors.get(k) || 0) + 1);
    }
  });

  await go(page, '/dashboard');
  console.log('If a sign-in is required, complete it now; continuing in 10s...');
  await page.waitForTimeout(10000);

  // 1. axe-core at 1280 px
  await page.setViewportSize({ width: 1280, height: 900 });
  for (const r of routes) {
    const landed = await go(page, r);
    const entry = { landedOn: landed, redirected: landed !== r };
    try {
      const res = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      entry.violations = res.violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.length }));
    } catch (e) { entry.error = String(e.message).slice(0, 200); }
    entry.title = await page.title();
    entry.h1 = await page.locator('h1').count();
    results.axe[r] = entry;
    console.log(`axe ${r}: ${entry.redirected ? '(redirected to ' + landed + ') ' : ''}${(entry.violations || []).length} rules`);
  }

  // 2. Responsive overflow
  for (const r of responsiveRoutes) {
    for (const w of viewports) {
      await page.setViewportSize({ width: w, height: 900 });
      await go(page, r);
      const m = await page.evaluate(() => {
        const off = [...document.querySelectorAll('body *')].filter(e => {
          const b = e.getBoundingClientRect();
          return b.width > 0 && b.right > window.innerWidth + 1;
        });
        const nav = document.querySelector('nav, [class*=sidenav]');
        return { scrollWidth: document.documentElement.scrollWidth, innerWidth: window.innerWidth, offscreen: off.length, navWidth: nav ? Math.round(nav.getBoundingClientRect().width) : null };
      });
      results.responsive.push({ route: r, width: w, ...m, overflow: m.scrollWidth > m.innerWidth });
    }
  }
  await page.setViewportSize({ width: 1280, height: 900 });

  // 3. Keyboard: tab order and focus visibility
  await go(page, '/contact/search');
  const seq = [];
  for (let i = 0; i < 25; i++) {
    await page.keyboard.press('Tab');
    seq.push(await page.evaluate(() => {
      const e = document.activeElement, cs = getComputedStyle(e);
      const name = e.getAttribute('aria-label') || (e.innerText || '').trim().slice(0, 25) || e.getAttribute('placeholder') || '';
      return { el: e.tagName, name, outline: cs.outlineStyle + ' ' + cs.outlineWidth, shadow: cs.boxShadow !== 'none' };
    }));
  }
  results.keyboard = { tabSequence: seq, landmarks: await page.evaluate(() => ({ main: document.querySelectorAll('main,[role=main]').length, nav: document.querySelectorAll('nav,[role=navigation]').length, header: document.querySelectorAll('header,[role=banner]').length })) };

  // 4. HTTP failure handling on the first /api GET during load. This is a bootstrap call,
  //    so 400/401/405 redirects may come from bootstrap, not the interceptor (see test-run-1).
  for (const status of failureStatuses) {
    let hit = null;
    const handler = async route => {
      const u = route.request().url();
      if (!hit && route.request().method() === 'GET' && /\/api\//.test(u) && !/translations|metadata/.test(u)) {
        hit = new URL(u).pathname;
        return route.fulfill({ status, contentType: 'application/json', body: status === 400 ? '[]' : '{}' });
      }
      return route.continue();
    };
    await page.route('**/*', handler);
    await go(page, '/contact/search');
    const text = (await page.locator('body').innerText().catch(() => '')).toLowerCase();
    results.http.push({ status, intercepted: hit, landedOn: new URL(page.url()).pathname, errorToast: text.includes('an error has occurred') });
    await page.unroute('**/*', handler);
  }

  // 5. Translation export format fallback (R3)
  await go(page, '/dashboard');
  results.export = await page.evaluate(async () => {
    const out = {};
    for (const f of ['xlsx', 'Xslx', 'csv']) {
      const x = await fetch('/api/translations/export?locale=en&format=' + f);
      out[f] = { status: x.status, disposition: x.headers.get('content-disposition'), bytes: (await x.arrayBuffer()).byteLength };
    }
    return out;
  });

  results.console = Object.fromEntries(errors);
  results.finished = new Date().toISOString();
  await browser.close().catch(() => {});
  child.kill();

  const dir = path.join(__dirname, 'results');
  fs.mkdirSync(dir, { recursive: true });
  const base = path.join(dir, `${channel}-${results.finished.replace(/[:.]/g, '-')}`);
  fs.writeFileSync(base + '.json', JSON.stringify(results, null, 2));

  const md = [`# Hub browser checks: ${channel} ${results.version}`, '', `Base URL: ${baseUrl}  Run: ${results.finished}`, '', '## axe-core (1280 px)', '', '| Route | Landed | Violations (id, impact, nodes) |', '|---|---|---|'];
  for (const [r, e] of Object.entries(results.axe)) md.push(`| ${r} | ${e.landedOn} | ${e.error || (e.violations.map(v => `${v.id} (${v.impact}, ${v.nodes})`).join('; ') || 'none')} |`);
  md.push('', '## Responsive', '', '| Route | Width | scrollWidth | Overflow | Off-screen elements | Nav px |', '|---|---|---|---|---|---|');
  for (const x of results.responsive) md.push(`| ${x.route} | ${x.width} | ${x.scrollWidth} | ${x.overflow ? 'YES' : 'no'} | ${x.offscreen} | ${x.navWidth} |`);
  md.push('', '## HTTP failures', '', '| Status | Intercepted | Landed on | Error toast |', '|---|---|---|---|');
  for (const h of results.http) md.push(`| ${h.status} | ${h.intercepted} | ${h.landedOn} | ${h.errorToast} |`);
  md.push('', '## Export fallback', '', '```json', JSON.stringify(results.export, null, 2), '```', '', '## Console errors (count)', '');
  for (const [k, v] of Object.entries(results.console)) md.push(`- ${v} x ${k}`);
  fs.writeFileSync(base + '.md', md.join('\n'));
  console.log(`Done. Results: ${base}.md`);
})().catch(e => { console.error(e); process.exit(1); });
