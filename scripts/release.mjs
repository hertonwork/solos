#!/usr/bin/env node
// What a push to main should release. .github/workflows/publish.yml runs this; it only reads, and publishes nothing.
//   node scripts/release.mjs         prints version, publish, release and commit, and hands them to GitHub Actions
//   node scripts/release.mjs live    exit 0 when package.json's version is on npm, 1 when it isn't
import fs from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

/**
 * The decision, from facts alone (test/release.test.mjs has the cases).
 *   head      the commit on main being looked at
 *   onNpm     null, or { gitHead }: the commit npm says this version was published from
 *   tagged    the commit the tag v<version> points at, or null
 *   released  whether GitHub has a release for that tag
 */
export function plan({ version, head, onNpm, tagged, released }) {
  const tag = `v${version}`;
  if (!onNpm) {
    // the tag is made after npm has the version, so an older one means somebody already used this number
    if (tagged && tagged !== head) throw new Error(`${tag} already points at ${tagged.slice(0, 7)}, and npm doesn't have ${version}. Raise the version in package.json.`);
    return { version, publish: true, release: !released, commit: head };
  }
  if (released) return { version, publish: false, release: false, commit: '' };
  // npm has it and GitHub doesn't: an earlier run stopped halfway. The release goes on the commit npm got, not on this one.
  const commit = tagged || onNpm.gitHead;
  if (!commit) throw new Error(`npm has ${version} but not the commit it came from. Make the GitHub release ${tag} by hand.`);
  return { version, publish: false, release: true, commit };
}

// "not there" and "couldn't ask" are different answers: only the statuses in `missing` mean the first
async function ask(url, missing, headers = {}) {
  const res = await fetch(url, { headers, signal: AbortSignal.timeout(20_000) });
  if (missing.includes(res.status)) return null;
  if (!res.ok) throw new Error(`${url} answered ${res.status}`);
  return res.json();
}

async function npmVersion({ name, version }) {
  const pkg = await ask(`https://registry.npmjs.org/${name.replace('/', '%2f')}`, [404], { 'cache-control': 'no-cache' });
  const found = pkg?.versions?.[version];
  return found ? { gitHead: found.gitHead || null } : null;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const pkg = JSON.parse(await fs.readFile(new URL('../package.json', import.meta.url), 'utf8'));
  const onNpm = await npmVersion(pkg);
  if (process.argv[2] === 'live') {
    console.log(`${pkg.name}@${pkg.version} ${onNpm ? 'is' : 'is not'} on npm`);
    process.exit(onNpm ? 0 : 1);
  }
  const { GITHUB_REPOSITORY: repo, GITHUB_SHA: head, GH_TOKEN, GITHUB_OUTPUT } = process.env;
  if (!repo || !head) throw new Error('GITHUB_REPOSITORY and GITHUB_SHA say which commit this is about');
  const api = `https://api.github.com/repos/${repo}`;
  const auth = GH_TOKEN ? { authorization: `Bearer ${GH_TOKEN}` } : {};
  const tag = `v${pkg.version}`;
  const tagged = (await ask(`${api}/commits/tags%2F${tag}`, [404, 422], auth))?.sha ?? null;
  const released = Boolean(await ask(`${api}/releases/tags/${tag}`, [404], auth));
  const out = plan({ version: pkg.version, head, onNpm, tagged, released });
  const lines = Object.entries(out).map(([k, v]) => `${k}=${v}`).join('\n');
  console.log(lines);
  if (GITHUB_OUTPUT) await fs.appendFile(GITHUB_OUTPUT, `${lines}\n`);
}
