// What a push to main releases, and that the workflow keeps its promises. No network: the decision is a pure function.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { plan } from '../scripts/release.mjs';

const head = 'a'.repeat(40), older = 'b'.repeat(40);
const facts = (over) => ({ version: '3.0.0', head, onNpm: null, tagged: null, released: false, ...over });

test('a raised version is published and released from this commit', () => {
  assert.deepEqual(plan(facts()), { version: '3.0.0', publish: true, release: true, commit: head });
});

test('a merge that leaves the version alone does nothing', () => {
  const out = plan(facts({ onNpm: { gitHead: older }, tagged: older, released: true }));
  assert.equal(out.publish, false);
  assert.equal(out.release, false);
});

test('when npm has it and GitHub does not, only the release is made, on the commit npm got', () => {
  assert.deepEqual(plan(facts({ onNpm: { gitHead: older } })), { version: '3.0.0', publish: false, release: true, commit: older });
  assert.equal(plan(facts({ onNpm: { gitHead: null }, tagged: older })).commit, older);
  assert.throws(() => plan(facts({ onNpm: { gitHead: null } })), /by hand/);
});

test('a number that is already tagged on another commit is refused', () => {
  assert.throws(() => plan(facts({ tagged: older, released: true })), /Raise the version/);
  assert.equal(plan(facts({ tagged: head })).publish, true);
});

test('the workflow runs on main only, and one job alone can speak to npm', async () => {
  const yml = await fs.readFile(new URL('../.github/workflows/publish.yml', import.meta.url), 'utf8');
  const on = yml.slice(yml.indexOf('\non:'), yml.indexOf('\npermissions:'));
  assert.match(on, /push:\s+branches: \[main\]/);
  assert.doesNotMatch(on, /pull_request|release|issue_comment|workflow_run/);
  assert.equal(yml.match(/^ +id-token: write/gm).length, 1);
  assert.equal(yml.match(/^ +contents: write/gm).length, 1);
  const job = yml.slice(yml.indexOf('\n  publish:'), yml.indexOf('\n  release:'));
  assert.match(job, /id-token: write/);
  assert.doesNotMatch(yml, /secrets\./);
});
