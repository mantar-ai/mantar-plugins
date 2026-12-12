// Run: node --test plugins/mantar-code-guru/scripts/stop-check.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const hook = join(dirname(fileURLToPath(import.meta.url)), 'stop-check.mjs');
function repo() {
  const d = mkdtempSync(join(tmpdir(), 'stoprepo-'));
  mkdirSync(join(d, 'shared'));
  writeFileSync(join(d, 'shared/schema.ts'), 'export const users = 1;\nexport function load() {}\n');
  execFileSync('git', ['init', '-q'], { cwd: d });
  execFileSync('git', ['add', '.'], { cwd: d });
  execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-qm', 'x'], { cwd: d });
  return d;
}
const run = (input) => spawnSync('node', [hook], { input: JSON.stringify(input) });

test('blocks once when a citation fails, naming the fix', () => {
  const cwd = repo();
  const r = run({ cwd, stop_hook_active: false, last_assistant_message: '`load` (shared/schema.ts:2) and schema.ts:1 define it.' });
  assert.equal(r.status, 0);
  const out = JSON.parse(r.stdout.toString());
  assert.equal(out.decision, 'block');
  assert.match(out.reason, /schema\.ts:1/);
  assert.match(out.reason, /shared\/schema\.ts/);
});

test('allows a clean answer, an answer with no citations, and a second stop', () => {
  const cwd = repo();
  for (const input of [
    { cwd, stop_hook_active: false, last_assistant_message: '`load` (shared/schema.ts:2) is the loader.' },
    { cwd, stop_hook_active: false, last_assistant_message: 'Done. No code was discussed.' },
    { cwd, stop_hook_active: true, last_assistant_message: 'schema.ts:1 again' },
  ]) {
    const r = run(input);
    assert.equal(r.status, 0);
    assert.equal(r.stdout.toString().trim(), '');
  }
});

test('does nothing outside a git repo', () => {
  const cwd = mkdtempSync(join(tmpdir(), 'nogit-'));
  const r = run({ cwd, stop_hook_active: false, last_assistant_message: 'x.ts:1' });
  assert.equal(r.stdout.toString().trim(), '');
});
