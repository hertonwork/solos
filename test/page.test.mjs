// The bundled page: it is one file, its street tells the truth about this server, its colors can be read.
// It reads public/, so `npm run build` first (npm run check does). test/browser.mjs uses the page.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createServer } from '../lib/solos.js';
import { homes } from '../site/street.mjs';
import { palette, projects, ratio } from '../site/house.mjs';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const html = read('public/index.html'), lost = read('public/404.html');

test('page: one file, nothing to fetch for the first screen, every slot filled', () => {
  for (const page of [html, lost]) assert.doesNotMatch(page, /<script[^>]+src=|<link[^>]+stylesheet|@import|@font-face|url\(["']?https?:|\{\{\w+\}\}/);
  assert.ok(html.includes(`${read('lib/solos.js').trimEnd().split('\n').length} lines`), 'it says how long the server is');
});

test('page: every house on the street says what this server really answers', async () => {
  const server = createServer({ publicDir: new URL('../public', import.meta.url).pathname });
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  try {
    for (const { path, says } of homes) {
      const r = await fetch(`http://127.0.0.1:${server.address().port}${path}`, { headers: { accept: 'text/html,*/*' } }), type = r.headers.get('content-type'), cache = r.headers.get('cache-control'), body = await r.text();
      assert.equal(String(r.status), says.slice(0, 3), path);
      if (/on every visit/.test(says)) assert.equal(cache, 'no-cache', path);
      if (/kept for a day/.test(says)) assert.equal(cache, 'public, max-age=86400', path);
      for (const kind of ['application/manifest+json', 'image/png']) if (says.includes(kind)) assert.ok(type.startsWith(kind), path);
      if (/JSON/.test(says)) for (const key of ['uptime', 'requests', 'node']) assert.ok(key in JSON.parse(body), path);
      if (/the app itself|the app again/.test(says)) assert.equal(body, html, path);
      if (r.status === 404) assert.notEqual(body, html, `${path} never gets the app`);
      assert.ok(html.includes(`data-path="${path}" data-says="${says}"`), `${path} is on the page`);
    }
  } finally { server.closeAllConnections?.(); server.close(); }
});

test('page: behind each door is the code of the example, as it is in the file, and one door is open', () => {
  const file = read('examples/tools.mjs'), shown = [...html.matchAll(/<pre>(.*?)<\/pre>/gs)].map(([, code]) => code.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'));
  assert.equal(shown.length, 3);
  for (const code of shown) assert.ok(file.includes(code), code.split('\n')[0]);
  const doors = [...html.matchAll(/<input[^>]+name="door"[^>]*>/g)].map(([tag]) => tag);
  assert.deepEqual([doors.length, doors.filter((tag) => / checked/.test(tag)).length], [shown.length, 1]);
});

test('page: text can be read by day and by night, and the rail leads to the other three', () => {
  const { light, dark } = palette('solos'), night = { ...light, wall: '#0b2740', key: '#fbf0d0' };   // when the server sleeps
  for (const [when, c] of Object.entries({ light, dark, night }))
    for (const [ink, on] of [['key', 'wall'], ['ink', 'bg'], ['ink', 'sf'], ['mut', 'bg'], ['mut', 'sf']]) assert.ok(ratio(c[ink], c[on]) >= 4.5, `${when}: ${ink} on ${on} is ${ratio(c[ink], c[on]).toFixed(2)}`);
  for (const p of projects) if (p.name !== 'solos') assert.ok(html.includes(`href="${p.url}"`), p.name);
});
