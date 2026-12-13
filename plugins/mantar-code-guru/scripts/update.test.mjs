// Run: node --test plugins/mantar-code-guru/scripts/update.test.mjs
// Simulates a mantar.ai release: a source repo tagged at the current version, then the next patch.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, cpSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const plugin = join(dirname(fileURLToPath(import.meta.url)), '..');
// The version in bin/_env, so this test needs no edit at each release.
const CURRENT = readFileSync(join(plugin, 'bin', '_env'), 'utf8').match(/MANTAR_CODE_VERSION=(\S+)/)[1];
const NEXT = CURRENT.replace(/\d+$/, (n) => String(Number(n) + 1));
const git = (cwd, ...a) => execFileSync('git', a, { cwd, stdio: ['ignore', 'pipe', 'pipe'] }).toString();

function release() {
  const src = mkdtempSync(join(tmpdir(), 'mc-src-'));
  cpSync(plugin, join(src, 'plugins/mantar-code-guru'), { recursive: true });
  git(src, 'init', '-q'); git(src, 'add', '.');
  git(src, '-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-qm', `v${CURRENT}`);
  git(src, 'tag', `mantar-code-guru--v${CURRENT}`);
  return src;
}
function bump(src) {
  const env = join(src, 'plugins/mantar-code-guru/bin/_env');
  writeFileSync(env, readFileSync(env, 'utf8').replace(`MANTAR_CODE_VERSION=${CURRENT}`, `MANTAR_CODE_VERSION=${NEXT}`));
  const skill = join(src, 'plugins/mantar-code-guru/skills/mantar-code-chat/SKILL.md');
  writeFileSync(skill, readFileSync(skill, 'utf8') + `\nRELEASE-${NEXT}\n`);
  git(src, '-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-qam', `v${NEXT}`);
  git(src, 'tag', `mantar-code-guru--v${NEXT}`);
  // An untagged commit on main must never be installed.
  writeFileSync(skill, readFileSync(skill, 'utf8') + '\nUNRELEASED\n');
  git(src, '-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-qam', 'wip');
}

test('install, then update to the newest release tag and re-export to every target', () => {
  const src = release();
  const h = mkdtempSync(join(tmpdir(), 'mc-home-'));
  const tgt = mkdtempSync(join(tmpdir(), 'mc-tgt-'));
  const env = { ...process.env, MANTAR_CODE_HOME: h, MANTAR_CODE_REPO: src };
  const upd = join(plugin, 'bin', 'mantar-code-update');
  execFileSync(upd, ['--install', '--targets', `skills:${tgt} codex:${tgt}`, '--updates', 'notify', '--tools-only'], { env });
  assert.equal(readFileSync(join(h, 'VERSION'), 'utf8').trim(), CURRENT);
  assert.match(readFileSync(join(h, 'config'), 'utf8'), /UPDATES=notify/);
  bump(src);
  const check = spawnSync(join(h, 'bin', 'mantar-code-update'), ['--check'], { env });
  assert.equal(check.status, 10, check.stderr.toString());
  assert.match(check.stdout.toString(), new RegExp(`${NEXT.replaceAll('.', '\\.')} is available`));
  execFileSync(join(h, 'bin', 'mantar-code-update'), ['--tools-only'], { env });
  assert.equal(readFileSync(join(h, 'VERSION'), 'utf8').trim(), NEXT);
  const chat = readFileSync(join(tgt, '.agents/skills/mantar-code-chat/SKILL.md'), 'utf8');
  assert.match(chat, new RegExp(`RELEASE-${NEXT}`));
  assert.doesNotMatch(chat, /UNRELEASED/);
  assert.ok(readFileSync(join(tgt, '.codex/agents/mantar-code-guru.toml'), 'utf8').includes('mantar.ai'));
  const again = spawnSync(join(h, 'bin', 'mantar-code-update'), ['--check'], { env });
  assert.equal(again.status, 0);
});

test('install from an unpacked zip works before the GitHub repo exists, and updates start once it does', () => {
  const unpacked = release(); // stands in for the unzipped mantar-plugins folder
  const h = mkdtempSync(join(tmpdir(), 'mc-home-'));
  const tgt = mkdtempSync(join(tmpdir(), 'mc-tgt-'));
  const missing = join(tmpdir(), 'no-such-repo-' + Date.now());
  const env = { ...process.env, MANTAR_CODE_HOME: h, MANTAR_CODE_REPO: missing };
  execFileSync(join(plugin, 'bin', 'mantar-code-update'),
    ['--install', '--source', unpacked, '--targets', `skills:${tgt} gemini:${tgt}`, '--updates', 'notify', '--tools-only'], { env });
  assert.equal(readFileSync(join(h, 'VERSION'), 'utf8').trim(), CURRENT);
  assert.ok(readFileSync(join(tgt, '.gemini/agents/mantar-code-guru.md'), 'utf8').includes('mantar.ai'));
  const check = spawnSync(join(h, 'bin', 'mantar-code-update'), ['--check'], { env });
  assert.equal(check.status, 0, check.stderr.toString());
  assert.match(check.stdout.toString(), /not reachable yet/);
  bump(unpacked);
  const env2 = { ...env, MANTAR_CODE_REPO: unpacked };
  assert.equal(spawnSync(join(h, 'bin', 'mantar-code-update'), ['--check'], { env: env2 }).status, 10);
  execFileSync(join(h, 'bin', 'mantar-code-update'), ['--tools-only'], { env: env2 });
  assert.equal(readFileSync(join(h, 'VERSION'), 'utf8').trim(), NEXT);
});
