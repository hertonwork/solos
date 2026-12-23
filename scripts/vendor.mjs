#!/usr/bin/env node
// Refresh the vendored toolchain from its upstream repositories.   node scripts/vendor.mjs
// These files are the whole build: minim (the page's reactivity), the sscss generator (its CSS), the rotor generator (its
// motion) and the minim page preflight. They are committed so that building needs no install; run this to pick up a new
// release. site/house.mjs, which the four sites share, comes from the minim repository too.
import { writeFile } from 'node:fs/promises';

const files = {
  'vendor/minim.min.js': 'https://raw.githubusercontent.com/hertonwork/minim/main/skills/minim-page/assets/minim.min.js',
  'vendor/sscss.mjs': 'https://raw.githubusercontent.com/hertonwork/sscss/main/skills/sscss/scripts/sscss.mjs',
  'vendor/rotor.mjs': 'https://raw.githubusercontent.com/hertonwork/rotor/main/skills/rotor/scripts/rotor.mjs',
  'vendor/preflight.mjs': 'https://raw.githubusercontent.com/hertonwork/minim/main/skills/minim-page/scripts/check.mjs',
  'site/house.mjs': 'https://raw.githubusercontent.com/hertonwork/minim/main/docs/house.mjs',
};
for (const [file, url] of Object.entries(files)) {
  const res = await fetch(url);
  if (!res.ok) { console.error(`${url}: ${res.status}`); process.exitCode = 1; continue; }
  const body = await res.text();
  await writeFile(new URL(`../${file}`, import.meta.url), body);
  console.log(`${file}  ${(body.length / 1024).toFixed(1)} KB`);
}
console.log('now: npm run build && npm run check');
