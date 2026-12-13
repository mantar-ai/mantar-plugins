// Run: node --test plugins/mantar-code-guru/scripts/setup.test.mjs
// Checks the cheap path of mantar-code-setup (tools only, no downloads).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const plugin = join(dirname(fileURLToPath(import.meta.url)), '..');
const setup = join(plugin, 'bin', 'mantar-code-setup');

function home() {
  return mkdtempSync(join(tmpdir(), 'mantar-code-home-'));
}

test('--tools-only copies every tool and the checker, and they run', () => {
  const h = home();
  execFileSync(setup, ['--tools-only'], { env: { ...process.env, MANTAR_CODE_HOME: h } });
  for (const tool of ['_env', 'cg', 'cg-index', 'archify', 'cite', 'find-polluter', 'mantar-code-setup']) {
    assert.ok(existsSync(join(h, 'bin', tool)), `missing bin/${tool}`);
  }
  assert.ok(existsSync(join(h, 'scripts', 'verify-citations.mjs')));
  assert.ok(existsSync(join(h, 'scripts', 'cite-roots.mjs')));
  assert.equal(readFileSync(join(h, 'VERSION'), 'utf8').trim(), readFileSync(join(plugin, 'bin', '_env'), 'utf8').match(/MANTAR_CODE_VERSION=(\S+)/)[1]);
  const repo = mkdtempSync(join(tmpdir(), 'mantar-code-repo-'));
  mkdirSync(join(repo, 'src'));
  writeFileSync(join(repo, 'src/a.ts'), 'export function foo() {}\n');
  writeFileSync(join(repo, 'answer.md'), '`foo` (src/a.ts:1)\n');
  const r = spawnSync(join(h, 'bin', 'cite'), ['--root', repo, join(repo, 'answer.md')]);
  assert.equal(r.status, 0, r.stdout.toString());
});

test('--tools-only is quiet and skips the copy when the version matches', () => {
  const h = home();
  execFileSync(setup, ['--tools-only'], { env: { ...process.env, MANTAR_CODE_HOME: h } });
  const out = execFileSync(setup, ['--tools-only', '--quiet'], { env: { ...process.env, MANTAR_CODE_HOME: h } }).toString();
  assert.equal(out, '');
});

test('--check reports missing engines without installing anything', () => {
  const h = home();
  execFileSync(setup, ['--tools-only'], { env: { ...process.env, MANTAR_CODE_HOME: h } });
  const r = spawnSync(setup, ['--check'], { env: { ...process.env, MANTAR_CODE_HOME: h } });
  assert.equal(r.status, 1);
  assert.match(r.stdout.toString(), /archify: missing/);
  assert.ok(!existsSync(join(h, 'engines', 'archify-3.3.5')));
});

test('mantar-code-context prints the routing note, profile and repo lessons, capped', () => {
  const h = home();
  execFileSync(setup, ['--tools-only'], { env: { ...process.env, MANTAR_CODE_HOME: h } });
  const repo = mkdtempSync(join(tmpdir(), 'myrepo-'));
  execFileSync('git', ['init', '-q'], { cwd: repo });
  mkdirSync(join(h, 'learnings'), { recursive: true });
  writeFileSync(join(h, 'profile.md'), 'Definition of done: tests green\n');
  writeFileSync(join(h, 'learnings', '_global.md'), 'Prefers short answers\n');
  const name = repo.split('/').pop();
  writeFileSync(join(h, 'learnings', `${name}.md`), 'cg misses registry callers\n' + 'x'.repeat(20000));
  const out = execFileSync(join(h, 'bin', 'mantar-code-context'), [], { cwd: repo, env: { ...process.env, MANTAR_CODE_HOME: h } }).toString();
  assert.match(out, /load the mantar-code-guru skill/);
  assert.match(out, /Definition of done: tests green/);
  assert.match(out, /Prefers short answers/);
  assert.match(out, /cg misses registry callers/);
  assert.ok(out.length < 9000, `too long: ${out.length}`);
});

test('mantar-code-context works with no profile and outside git', () => {
  const h = home();
  execFileSync(setup, ['--tools-only'], { env: { ...process.env, MANTAR_CODE_HOME: h } });
  const dir = mkdtempSync(join(tmpdir(), 'nogit-'));
  const out = execFileSync(join(h, 'bin', 'mantar-code-context'), [], { cwd: dir, env: { ...process.env, MANTAR_CODE_HOME: h } }).toString();
  assert.match(out, /load the mantar-code-guru skill/);
  assert.match(out, /mantar-code-setup interview|no profile yet/i);
});

test('plugin.json and bin/_env carry the same version', () => {
  const manifest = JSON.parse(readFileSync(join(plugin, '.claude-plugin', 'plugin.json'), 'utf8'));
  const env = readFileSync(join(plugin, 'bin', '_env'), 'utf8').match(/MANTAR_CODE_VERSION=(\S+)/)[1];
  assert.equal(manifest.version, env);
});
