#!/usr/bin/env node
// Build the page: site/ → public/.   node scripts/build.mjs
//
//   site/index.html, site/404.html   page templates: sscss and rotor classes, minim bindings, and {{slots}} this file fills
//   site/house.mjs                   the rail, the footer, the five drawings and the shared rules: the same file in minim,
//                                    sscss, rotor, solos and radar
//   site/street.mjs                  the houses and the sidewalk of the first screen
//   site/app.js                      the page's own script, inlined at {{app}}
//   site/sw.js                       service worker template → public/sw.js with VERSION and PRECACHE filled in
//   vendor/minim.min.js              minim, inlined at {{minim}}
//   vendor/sscss.mjs, rotor.mjs      generate exactly the CSS and motion each page uses
//
// No dependencies: the vendored files are the whole toolchain (`npm run vendor` refreshes them from GitHub).
import { readFile, writeFile, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { cssFor, classesIn } from '../vendor/sscss.mjs';
import { write as rotor } from '../vendor/rotor.mjs';
import * as house from '../site/house.mjs';
import { homes, house as drawn, sidewalk } from '../site/street.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const at = (...p) => path.join(root, ...p);
const read = (...p) => readFile(at(...p), 'utf8');
const kb = (s) => `${(Buffer.byteLength(s) / 1024).toFixed(1)} KB`;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const minim = (await read('vendor', 'minim.min.js')).trim();
const app = (await read('site', 'app.js'))
  .split('\n').filter((l) => !/^\s*(\/\/|\/?\*)/.test(l)).map((l) => l.replace(/^\s+/, '')).join('\n').trim();   // comments and indent off
for (const [name, js] of [['minim', minim], ['app', app]]) if (js.includes('</script')) throw new Error(`${name} contains "</script" and cannot be inlined`);

// the sun without its hook: here it is up in the sky, and the small ones along the day are copies of it
const hook = '<circle cx="100" cy="21" r="15" fill="none" stroke="var(--iron)" stroke-width="5"/><path fill="var(--iron)" d="M97 34h6v72h-6z"/>';
if (!house.art.sun.includes(hook)) throw new Error('the sun was redrawn: its hook is not where it was');
const sun = house.art.sun.replace(hook, ''), paint = house.palette('solos');
// the three tools of the example, as they are in the file: what the page shows is what the file does
const example = await read('examples', 'tools.mjs'), doors = [['dns_check', '#b5301b'], ['whois', '#0f5a5e'], ['sunset', '#17498c']];
const tool = (name) => { const a = example.indexOf(`export const ${name} = {`); if (a < 0) throw new Error(`examples/tools.mjs has no ${name}`); return example.slice(a, example.indexOf('\n};', a) + 3); };
const code = (js) => esc(js).replace(/(`[^`]*`|'[^']*')|\b(export|const|async|await|return)\b/g, (m, text) => text ? `<i>${m}</i>` : `<b>${m}</b>`);
const slots = {
  tools: doors.map(([name]) => `<pre>${code(tool(name))}</pre>`).join('\n'),
  doors: doors.map(([name, color], i) => `<label><input class="sr" type="radio" name="door" id="door${i + 1}"${i === 2 ? ' checked' : ''}><b>${name}</b><span style="--c:${color}"><i></i></span></label>`).join(''),
  house: house.css('solos'), symbols: house.symbols, wallLight: paint.light.wall, wallDark: paint.dark.wall,
  rail: house.rail('solos', '<a class="ro-line hd m-ib" href="#does">What it does</a><a class="ro-line" href="https://github.com/hertonwork/solos">GitHub</a><a class="ro-line hd m-ib" href="https://www.npmjs.com/package/@labs_kai/solos">npm</a>'),
  foot: house.foot('solos', 'Leave the light on.'),
  install: house.copy('npx @labs_kai/solos dist'),
  sun: `<g id="sol">${sun}</g>`, sol: '<svg viewBox="0 52 200 200" aria-hidden="true"><use href="#sol"/></svg>',
  street: homes.map((h) => `<li><button type="button" class="home" data-path="${h.path}" data-says="${esc(h.says)}">${drawn(h)}<b>${h.name}</b><span class="sr">, ${h.path}</span></button></li>`).join('\n'),
  sidewalk, lines: String((await read('lib', 'solos.js')).trimEnd().split('\n').length),
  prompt: esc((await read('site', 'prompt.txt')).trim()), minim, app,
};

async function page(name) {
  const p = house.build(await read('site', name), slots, { cssFor, classesIn, rotor });
  await writeFile(at('public', name), p.html);
  console.log(`public/${name}  ${kb(p.html)}  (sscss ${p.used.length} classes, ${p.sheet.length} B; rotor ${p.effects.length} effects, ${p.motion.length} B; minim ${p.html.includes(minim) ? kb(minim) : 'not used'})`);
}

await page('index.html');
await page('404.html');

// --- service worker: a version from the bytes of everything it precaches -------------------------------------------
const precache = ['/index.html', '/404.html', '/manifest.webmanifest', '/favicon.ico', '/apple-touch-icon.png',
  '/android-chrome-192x192.png', '/android-chrome-512x512.png', '/icon-maskable-512.png'];
const hash = createHash('sha256');
const shipped = [];
for (const p of precache) {
  try { await stat(at('public', p)); shipped.push(p); hash.update(p).update(await readFile(at('public', p))); }
  catch { console.error(`sw: ${p} is in the precache list but not in public/ — skipped`); }
}
const sw = (await read('site', 'sw.js'))
  .replace('__VERSION__', hash.digest('hex').slice(0, 8))
  .replace('__PRECACHE__', JSON.stringify(shipped));
await writeFile(at('public', 'sw.js'), sw);
console.log(`public/sw.js  ${kb(sw)}  version ${sw.match(/VERSION = '(\w+)'/)[1]}, ${shipped.length} precached`);
