// Run: node --test plugins/mantar-code-guru/scripts/export.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, existsSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const plugin = join(dirname(fileURLToPath(import.meta.url)), '..');
const exporter = join(plugin, 'bin', 'mantar-code-export');
const run = (args) => execFileSync(exporter, args).toString();
const home = () => mkdtempSync(join(tmpdir(), 'mc-export-'));

test('skills go into <root>/.agents/skills, one folder per skill', () => {
  const h = home();
  run(['skills', '--root', h]);
  const skills = readdirSync(join(h, '.agents/skills'));
  for (const s of ['mantar-code-guru', 'mantar-code-chat', 'mantar-code-reflect', 'mantar-tdd', 'mantar-verify']) {
    assert.ok(skills.includes(s), `missing ${s}`);
    assert.ok(existsSync(join(h, '.agents/skills', s, 'SKILL.md')));
  }
});

test('codex agents are TOML with effort low for the reader, high for the advisor, no pinned model', () => {
  const h = home();
  run(['agents', '--tool', 'codex', '--root', h]);
  const reader = readFileSync(join(h, '.codex/agents/mantar-code-reader.toml'), 'utf8');
  const advisor = readFileSync(join(h, '.codex/agents/mantar-code-advisor.toml'), 'utf8');
  assert.match(reader, /^name = "mantar-code-reader"$/m);
  assert.match(reader, /^model_reasoning_effort = "low"$/m);
  assert.match(advisor, /^model_reasoning_effort = "high"$/m);
  assert.doesNotMatch(reader, /^model = /m);
  assert.match(reader, /developer_instructions = """[\s\S]*mantar\.ai[\s\S]*"""/);
});

test('gemini, cursor and copilot agents inherit the model; cursor helpers are readonly', () => {
  const h = home();
  for (const tool of ['gemini', 'cursor', 'copilot']) run(['agents', '--tool', tool, '--root', h]);
  const g = readFileSync(join(h, '.gemini/agents/mantar-code-reader.md'), 'utf8');
  assert.match(g, /^model: inherit$/m);
  assert.doesNotMatch(g, /^tools:|^color:|^effort:/m);
  const c = readFileSync(join(h, '.cursor/agents/mantar-code-advisor.md'), 'utf8');
  assert.match(c, /^model: inherit$/m);
  assert.match(c, /^readonly: true$/m);
  const lead = readFileSync(join(h, '.cursor/agents/mantar-code-guru.md'), 'utf8');
  assert.doesNotMatch(lead, /^readonly:/m);
  const p = readFileSync(join(h, '.copilot/agents/mantar-code-guru.agent.md'), 'utf8');
  assert.doesNotMatch(p, /^model:/m);
  assert.match(p, /^name: mantar-code-guru$/m);
});

test('claude agents keep the haiku/opus aliases', () => {
  const h = home();
  run(['agents', '--tool', 'claude', '--root', h]);
  assert.match(readFileSync(join(h, '.claude/agents/mantar-code-reader.md'), 'utf8'), /^model: haiku$/m);
  assert.match(readFileSync(join(h, '.claude/agents/mantar-code-advisor.md'), 'utf8'), /^model: opus$/m);
});

test('the auto-use block is printed once and is idempotent-marked', () => {
  const out = run(['instructions']);
  assert.match(out, /<!-- mantar-code-guru:start -->/);
  assert.match(out, /<!-- mantar-code-guru:end -->/);
  assert.match(out, /load the mantar-code-guru skill/);
  assert.match(out, /mantar\.ai/);
  assert.match(out, /run ~\/\.mantar-code\/bin\/mantar-code-context/);
});
