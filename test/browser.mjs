// Opens the bundled page on this server in a browser and uses it the way a visitor does.   npm run test:browser
// Needs Playwright on the machine (npx playwright install chromium): a dev-only tool, never installed here.
// BROWSER=firefox or BROWSER=webkit, Safari's engine, runs the same checks there.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from '../lib/solos.js';
import { homes } from '../site/street.mjs';

const playwright = await import('playwright');
const publicDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../public');
const server = createServer({ publicDir }); await new Promise((r) => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/`;

let failed = 0, n = 0;
const check = (name, ok, extra = '') => { n++; console.log(`${ok ? 'ok' : 'FAIL'} ${n} - ${name}${extra ? ` (${extra})` : ''}`); if (!ok) failed++; };
const browser = await playwright[process.env.BROWSER || 'chromium'].launch();
const open = async (options) => {
  const context = await browser.newContext(options), page = await context.newPage(), errors = [];
  // the doors that lead nowhere answer 404 on purpose, and the browser logs each one
  page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => m.type() === 'error' && !/404 \(Not Found\)/.test(m.text()) && errors.push(m.text()));
  await page.goto(url); await page.waitForFunction(() => document.querySelector('.home').dataset.s === '200' && app.sw === 'on duty', null, { timeout: 10000 });
  return { context, page, errors };
};
const knock = async (page, name) => { await page.click(`.home:has(b:text-is("${name}"))`); await page.waitForFunction(() => !app.busy); };
const still = (page) => page.evaluate(() => new Promise((ok) => { let y = -1, n = 0; const t = setInterval(() => { n = scrollY === y ? n + 1 : 0; y = scrollY; if (n > 5) { clearInterval(t); ok(); } }, 60); }));
const said = (page) => page.evaluate(() => document.querySelector('.said').innerText.trim());
const lit = (page) => page.evaluate(() => [...document.querySelectorAll('.home')].filter((e) => e.dataset.s === '200').map((e) => e.dataset.path).join(' '));
try {
  for (const [name, width, colorScheme] of [['desktop', 1280, 'light'], ['phone', 390, 'light'], ['dark', 1280, 'dark']]) {
    const { context, page, errors } = await open({ viewport: { width, height: 900 }, colorScheme });
    // a click aims at the middle of the link, and fails when something lies over it (the stars of the night did, unseen by day)
    await page.click('a[href="#yours"]', { timeout: 3000 }).catch(() => {}); await still(page);
    const top = await page.evaluate(() => Math.round(document.querySelector('#yours').getBoundingClientRect().top));
    check(`${name}: the link in the first room leads to the last one`, Math.abs(top) < 3, `${top}px off`);
    await page.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 400) { scrollTo({ top: y, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 40)); } });
    const [sw, cw] = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
    check(`${name}: nothing sticks out sideways`, sw <= cw, `${sw} > ${cw}`);
    const wall = await page.evaluate(() => getComputedStyle(document.querySelector('.hall')).backgroundColor);
    check(`${name}: the wall has its color`, wall === (colorScheme === 'dark' ? 'rgb(11, 39, 64)' : 'rgb(147, 213, 227)'), wall);
    check(`${name}: no errors`, errors.length === 0, errors.join('; '));
    await context.close();
  }

  const { context, page, errors } = await open({ viewport: { width: 1280, height: 900 } });
  check('street: the first door opens by itself', (await said(page)) === '200 OK' && await page.evaluate(() => app.h['cache-control'] === 'no-cache' && app.who.startsWith('Answered by the server')));
  const wrong = [];
  for (const h of homes) { await knock(page, h.name); const [path, status, window] = await page.evaluate((p) => [app.path, app.status, document.querySelector(`.home[data-path="${p}"]`).dataset.s], h.path); if (path !== h.path || status !== h.says.slice(0, 3) || window !== status) wrong.push(`${h.path}: ${status}`); }
  check('street: nine doors, nine answers, each in its window', wrong.length === 0, wrong.join('; '));
  await page.click('#sleep'); await page.waitForFunction(() => /lights? on/.test(app.statusText), null, { timeout: 10000 });
  check('night: the houses this device keeps a copy of stay lit, and only those', (await lit(page)) === '/ /about /manifest.webmanifest /android-chrome-192x192.png' && (await said(page)) === '4 lights on', await lit(page));
  await knock(page, 'A route'); check('night: a route of the app still answers, without the server', (await said(page)) === '200 OK' && /had a copy/.test(await page.evaluate(() => app.who)));
  await knock(page, 'The pulse'); check('night: the process does not', (await said(page)) === 'Nobody home');
  await page.click('#sleep'); await page.waitForFunction(() => app.status === '200' && !app.asleep && !app.busy);
  check('morning: the server is awake again', !(await page.evaluate(() => document.documentElement.classList.contains('asleep'))));
  check('meter: this visit, measured', await page.evaluate(() => /^\d+\.\d$/.test(app.kb) && app.assets === '0' && /ms$/.test(app.fcp) && app.proc === true && +app.requests.replace(/\D/g, '') > 5), await page.evaluate(() => `${app.kb} KB`));
  check('no errors after all of that', errors.length === 0, errors.join('; '));

  // the promise of the night shift, for real: no server at all, and the app still opens
  server.closeAllConnections(); await new Promise((r) => server.close(r));
  await page.goto(`${url}some/route`); check('offline: a route of the app opens with the server gone', /keeps the lights on/.test((await page.textContent('h1')).replace(/\s+/g, ' ')));
  await context.close();
} finally { await browser.close(); server.close(); }
console.log(`\n${n - failed}/${n} passed`);
process.exit(failed ? 1 : 0);
