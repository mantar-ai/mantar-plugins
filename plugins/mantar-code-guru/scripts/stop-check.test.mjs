// Run: node --test plugins/mantar-code-guru/scripts/stop-check.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, mkdirSync, readFileSync, realpathSync } from 'node:fs';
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

// An answer about another checkout (a worktree, a second repo) is checked
// against the repo the agent last ran `cite` on, not only the session's folder.
const citeCli = join(dirname(fileURLToPath(import.meta.url)), 'verify-citations.mjs');
function other() {
  const d = repo();
  writeFileSync(join(d, 'shared/branch-only.ts'), 'export function pin() {}\n');
  return d;
}
const runWith = (home, input) => spawnSync('node', [hook], { input: JSON.stringify(input), env: { ...process.env, MANTAR_CODE_HOME: home } });

test('cite records the repo it checked', () => {
  const home = mkdtempSync(join(tmpdir(), 'mchome-'));
  const wt = other();
  const answer = join(home, 'a.md');
  writeFileSync(answer, '`pin` (shared/branch-only.ts:1) pins it.');
  const r = spawnSync('node', [citeCli, '--root', wt, answer], { env: { ...process.env, MANTAR_CODE_HOME: home } });
  assert.equal(r.status, 0);
  const roots = JSON.parse(readFileSync(join(home, 'out/cite-roots.json'), 'utf8'));
  assert.equal(roots[0].root, realpathSync(wt));
});

test('allows an answer that passes in the repo cite last checked', () => {
  const home = mkdtempSync(join(tmpdir(), 'mchome-'));
  const cwd = repo();
  const wt = other();
  const answer = join(home, 'a.md');
  const text = '`pin` (shared/branch-only.ts:1) pins it.';
  writeFileSync(answer, text);
  spawnSync('node', [citeCli, '--root', wt, answer], { env: { ...process.env, MANTAR_CODE_HOME: home } });
  const r = runWith(home, { cwd, stop_hook_active: false, last_assistant_message: text });
  assert.equal(r.stdout.toString().trim(), '');
});

test('still blocks when the answer fails in every checked repo, and ignores stale records', () => {
  const home = mkdtempSync(join(tmpdir(), 'mchome-'));
  const cwd = repo();
  const wt = other();
  mkdirSync(join(home, 'out'), { recursive: true });
  const old = new Date(Date.now() - 3 * 3600 * 1000).toISOString();
  writeFileSync(join(home, 'out/cite-roots.json'), JSON.stringify([{ root: realpathSync(wt), at: old }]));
  const r = runWith(home, { cwd, stop_hook_active: false, last_assistant_message: '`pin` (shared/branch-only.ts:1) pins it.' });
  assert.equal(JSON.parse(r.stdout.toString()).decision, 'block');
});
