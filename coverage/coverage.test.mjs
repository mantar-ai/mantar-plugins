// Run: node --test coverage/coverage.test.mjs
// Fails when any item in a source ledger has no place in the rewrite, or when
// the phrase a map points to isn't in the file it names.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const plugin = join(here, '..', 'plugins', 'mantar-code-guru');
const norm = (s) => s.replace(/\s+/g, ' ').trim();

for (const ledgerFile of readdirSync(join(here, 'ledgers')).filter((f) => f.endsWith('.jsonl'))) {
  const src = ledgerFile.replace('.jsonl', '');
  test(`${src}: every ledger item has a home in the rewrite`, () => {
    const ids = readFileSync(join(here, 'ledgers', ledgerFile), 'utf8')
      .split('\n').filter((l) => l.trim()).map((l) => JSON.parse(l).id);
    const mapPath = join(here, 'maps', `${src}.json`);
    assert.ok(existsSync(mapPath), `missing coverage/maps/${src}.json`);
    const map = JSON.parse(readFileSync(mapPath, 'utf8'));
    const missing = ids.filter((id) => !(id in map));
    assert.deepEqual(missing, [], `${missing.length} unmapped items`);
    const broken = [];
    const cache = new Map();
    for (const id of ids) {
      const target = map[id];
      if (target.startsWith('OMITTED: ')) continue;
      const hash = target.indexOf('#');
      const file = target.slice(0, hash);
      const phrase = norm(target.slice(hash + 1));
      if (hash < 1 || phrase.split(' ').length < 4) { broken.push(`${id}: bad target "${target}"`); continue; }
      const full = join(plugin, file);
      if (!cache.has(full)) cache.set(full, existsSync(full) ? norm(readFileSync(full, 'utf8')) : null);
      const body = cache.get(full);
      if (body === null) broken.push(`${id}: no file ${file}`);
      else if (!body.includes(phrase)) broken.push(`${id}: phrase not in ${file}: "${phrase}"`);
    }
    assert.deepEqual(broken, [], `${broken.length} broken targets`);
  });
}
