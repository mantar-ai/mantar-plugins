// Run: node --test ~/.claude/skills/mantar-decode/scripts/verify-citations.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { verifyCitations } from './verify-citations.mjs';

function fixtureRepo() {
  const root = mkdtempSync(join(tmpdir(), 'decode-cite-'));
  mkdirSync(join(root, 'src'));
  writeFileSync(
    join(root, 'src/dispatch.ts'),
    [
      '// dispatchTool is called by the orchestrator',
      'const HANDLERS = { a: () => 1 };',
      'export function dispatchTool(name: string) {',
      '  return HANDLERS[name]();',
      '}',
    ].join('\n') + '\n',
  );
  execFileSync('git', ['init', '-q'], { cwd: root });
  execFileSync('git', ['add', '.'], { cwd: root });
  execFileSync('git', ['-c', 'user.email=t@t', '-c', 'user.name=t', 'commit', '-qm', 'x'], { cwd: root });
  const rev = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root }).toString().trim();
  return { root, rev };
}

test('a symbol cited on the line that defines it passes', () => {
  const { root, rev } = fixtureRepo();
  const r = verifyCitations('`dispatchTool` (src/dispatch.ts:3) is the entry.', { root, rev });
  assert.equal(r.total, 1);
  assert.equal(r.failures.length, 0);
});

test('a symbol cited on a real line that does not contain it fails', () => {
  const { root, rev } = fixtureRepo();
  const r = verifyCitations('`dispatchTool` (src/dispatch.ts:2)', { root, rev });
  assert.equal(r.failures.length, 1);
  assert.equal(r.failures[0].reason, 'symbol-not-in-range');
});

test('a line past the end of the file fails', () => {
  const { root, rev } = fixtureRepo();
  const r = verifyCitations('see src/dispatch.ts:99', { root, rev });
  assert.equal(r.failures[0].reason, 'line-out-of-range');
});

test('a file that does not exist at the revision fails', () => {
  const { root, rev } = fixtureRepo();
  const r = verifyCitations('see src/missing.ts:1', { root, rev });
  assert.equal(r.failures[0].reason, 'file-not-found');
});

test('a range citation passes when the symbol is inside the range', () => {
  const { root, rev } = fixtureRepo();
  const r = verifyCitations('`HANDLERS` (src/dispatch.ts:3-4)', { root, rev });
  assert.equal(r.failures.length, 0);
});

test('citing a comment line as code is a warning, not a pass', () => {
  const { root, rev } = fixtureRepo();
  const r = verifyCitations('called at src/dispatch.ts:1', { root, rev });
  assert.equal(r.failures.length, 0);
  assert.equal(r.warnings[0].reason, 'comment-line');
});

test('an answer with no citations reports zero, so callers can fail it', () => {
  const { root, rev } = fixtureRepo();
  const r = verifyCitations('It is probably in the dispatcher.', { root, rev });
  assert.equal(r.total, 0);
});

test('a signature in backticks passes when its identifiers are in range', () => {
  const { root, rev } = fixtureRepo();
  const r = verifyCitations('`(name: string)` (src/dispatch.ts:3-4)', { root, rev });
  assert.equal(r.failures.length, 0);
});

test('a bare file name gets a suggested repo-relative path', () => {
  const { root, rev } = fixtureRepo();
  const r = verifyCitations('`dispatchTool` (dispatch.ts:3)', { root, rev });
  assert.equal(r.failures[0].reason, 'file-not-found');
  assert.deepEqual(r.failures[0].suggest, ['src/dispatch.ts']);
});

test('the CLI never waits on stdin when no answer file is given', () => {
  const cli = new URL('./verify-citations.mjs', import.meta.url).pathname;
  let status = 0;
  try {
    execFileSync('node', [cli, '--root', '.'], { timeout: 5000, stdio: ['pipe', 'pipe', 'pipe'] });
  } catch (e) {
    status = e.status;
    assert.notEqual(e.signal, 'SIGTERM', 'CLI hung waiting for input');
  }
  assert.equal(status, 64);
});

test('without --rev it checks the working tree, even outside git', () => {
  const root = mkdtempSync(join(tmpdir(), 'decode-nogit-'));
  mkdirSync(join(root, 'src'));
  writeFileSync(join(root, 'src/a.ts'), 'export function foo() {}\n');
  assert.equal(verifyCitations('`foo` (src/a.ts:1)', { root }).failures.length, 0);
  assert.equal(verifyCitations('`bar` (src/a.ts:1)', { root }).failures[0].reason, 'symbol-not-in-range');
});

test('URLs are not citations, even with a port and a file name', () => {
  const root = mkdtempSync(join(tmpdir(), 'decode-url-'));
  const r = verifyCitations('Docs at http://x.com:8080/a.ts:5 and https://example.com/b.js:12.', { root });
  assert.equal(r.total, 0);
});
