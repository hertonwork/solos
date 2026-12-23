#!/usr/bin/env node
// The app's icons, drawn from the page's own sun.   node scripts/icons.mjs
// Needs Playwright with Chromium (npx playwright install chromium): a dev-only tool, not a dependency of the server.
// The hat belonged to the cowboy this project had for an icon in its first years. The sun kept it.
//   public/android-chrome-192x192.png, android-chrome-512x512.png, icon-maskable-512.png, apple-touch-icon.png
//   public/favicon-16x16.png, favicon-32x32.png, favicon.ico (16, 32 and 48)
import { writeFile } from 'node:fs/promises';
import { art } from '../site/house.mjs';

const { chromium } = await import('playwright');
const file = (name) => new URL(`../public/${name}`, import.meta.url);
const hook = art.sun.match(/<circle cx="100" cy="21"[^>]*\/><path[^>]*\/>/)[0], rays = art.sun.match(/^<g class="rays">[\s\S]*?<\/g><\/g>/)[0];
const hat = '<path fill="#623515" d="M71 109q-7-46 13-49 8-1 16 6 8-7 16-6 20 3 13 49z"/><path fill="#8a4f24" d="M74 104q-5-39 11-41 7-1 15 6 8-7 15-6 16 2 11 41z"/><path fill="#b5301b" d="M71.5 98h57l.5 11h-58z"/><path fill="#8a4f24" d="M40 98q-3 5 2 10 22 20 58 20t58-20q5-5 2-10-3-3-9 1-22 13-51 13T49 99q-6-4-9-1z"/><path fill="#623515" d="M42 108q22 20 58 20t58-20q3-3 3-6-20 18-61 18T39 102q0 3 3 6z"/>';
/** `view` is x, y and side of the square that shows. Small icons go without rays: at 16 pixels they are only noise. */
const svg = ({ view: [x, y, side], sky, round = 0, small }) => `<svg viewBox="${x} ${y} ${side} ${side}">${sky ? `<rect x="${x}" y="${y}" width="${side}" height="${side}" rx="${round}" fill="#93d5e3"/>` : ''}${art.sun.replace(hook, '').replace(small ? rays : '', '')}${hat}</svg>`;

const browser = await chromium.launch();
const draw = async (size, options) => {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(`<style>*{margin:0}:root{--red:#b5301b;--iron:#12383b;--rays:#b5301b;--rays2:#fff0bd;--face:#ffd95e}svg{display:block;width:${size}px;height:${size}px}.shut{opacity:0}</style>${svg(options)}`);
  const png = await page.screenshot({ omitBackground: true }); await page.close(); return png;
};
const whole = { view: [-14, 40, 228], sky: true, round: 46 }, face = { view: [26, 57, 148], small: true };
await writeFile(file('android-chrome-512x512.png'), await draw(512, whole));
await writeFile(file('android-chrome-192x192.png'), await draw(192, whole));
await writeFile(file('apple-touch-icon.png'), await draw(180, { ...whole, round: 0 }));
await writeFile(file('icon-maskable-512.png'), await draw(512, { view: [-34, 20, 268], sky: true }));
const small = await Promise.all([16, 32, 48].map(async (size) => [size, await draw(size, face)]));
await writeFile(file('favicon-16x16.png'), small[0][1]);
await writeFile(file('favicon-32x32.png'), small[1][1]);
// an .ico is a list of pictures: 6 bytes of header, 16 for each entry, then the PNGs themselves
const head = Buffer.alloc(6 + 16 * small.length); head.writeUInt16LE(1, 2); head.writeUInt16LE(small.length, 4);
let at = head.length;
small.forEach(([size, png], i) => { const e = 6 + 16 * i; head[e] = head[e + 1] = size; head.writeUInt16LE(1, e + 4); head.writeUInt16LE(32, e + 6); head.writeUInt32LE(png.length, e + 8); head.writeUInt32LE(at, e + 12); at += png.length; });
await writeFile(file('favicon.ico'), Buffer.concat([head, ...small.map(([, png]) => png)]));
await browser.close();
console.log('public/: 7 icons');
