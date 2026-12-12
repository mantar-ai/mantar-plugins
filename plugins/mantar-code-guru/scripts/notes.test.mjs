// Run: node --test plugins/mantar-code-guru/scripts/notes.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const bin = join(dirname(fileURLToPath(import.meta.url)), '..', 'bin', 'mantar-code-notes');
const env = (h) => ({ ...process.env, MANTAR_CODE_HOME: h });
const repo = () => { const d = mkdtempSync(join(tmpdir(), 'notesrepo-')); execFileSync('git', ['init', '-q'], { cwd: d }); return d; };
const notes = (h, cwd, ...args) => execFileSync(bin, args, { cwd, env: env(h) }).toString();

test('add files a note under its section and show prints it', () => {
  const h = mkdtempSync(join(tmpdir(), 'mc-')); const r = repo();
  notes(h, r, 'add', 'goal', 'Trace checkout to the payment write');
  notes(h, r, 'add', 'fact', '`charge` (src/pay.ts:42) writes payments');
  notes(h, r, 'add', 'next', 'Read the retry branch');
  const out = notes(h, r, 'show');
  assert.match(out, /## Goal\n- Trace checkout/);
  assert.match(out, /## Facts\n- `charge` \(src\/pay.ts:42\)/);
  assert.match(out, /## Next\n- Read the retry branch/);
});

test('done moves a matching next item to Done; duplicates are not added twice', () => {
  const h = mkdtempSync(join(tmpdir(), 'mc-')); const r = repo();
  notes(h, r, 'add', 'next', 'Read the retry branch');
  notes(h, r, 'add', 'next', 'Read the retry branch');
  notes(h, r, 'done', 'retry branch');
  const out = notes(h, r, 'show');
  assert.doesNotMatch(out, /## Next\n- Read the retry/);
  assert.equal(out.match(/Read the retry branch/g).length, 1);
  assert.match(out, /## Done\n- Read the retry branch/);
});

test('auto-compresses past the line budget: keeps goal and pinned, archives old done and facts', () => {
  const h = mkdtempSync(join(tmpdir(), 'mc-')); const r = repo();
  notes(h, r, 'add', 'goal', 'Keep me');
  notes(h, r, 'add', 'fact', 'PIN critical: never touch prod');
  for (let i = 0; i < 120; i++) notes(h, r, 'add', i % 2 ? 'fact' : 'done', `item ${i}`);
  const out = notes(h, r, 'show');
  assert.ok(out.split('\n').length <= 80, `too long: ${out.split('\n').length}`);
  assert.match(out, /Keep me/);
  assert.match(out, /PIN critical/);
  assert.match(out, /item 119/);
  assert.match(out, /older notes archived/);
  const name = r.split('/').pop();
  assert.ok(existsSync(join(h, 'notes', `${name}.archive.md`)));
  assert.match(readFileSync(join(h, 'notes', `${name}.archive.md`), 'utf8'), /item 0/);
});

test('clear empties the working notes but keeps the archive', () => {
  const h = mkdtempSync(join(tmpdir(), 'mc-')); const r = repo();
  notes(h, r, 'add', 'next', 'x');
  notes(h, r, 'clear');
  assert.doesNotMatch(notes(h, r, 'show'), /- x/);
});
