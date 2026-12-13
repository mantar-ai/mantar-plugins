#!/usr/bin/env node
// Checks every path:line citation in an answer against the repository.
//
// Usage: node verify-citations.mjs --root <repo> [--rev <sha>] <answer.md | ->
//        ("-" reads stdin; no argument is a usage error, never a hang)
// Exit 0 when every citation resolves, 1 on any failure, 2 when the answer
// has no citations at all.
//
// Two citation forms are checked:
//   `symbol` (path:line) or `symbol` (path:start-end)  existence + the symbol is in range
//   path:line or path:start-end                         existence only
// Archify's own check confirms a line exists; it does not confirm the line
// holds the claimed code. The symbol form closes that gap.

import { recordCiteRoot } from './cite-roots.mjs';
import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PATH = String.raw`[A-Za-z0-9_@][A-Za-z0-9_@./-]*\.[A-Za-z0-9]+`;
const RANGE = String.raw`(\d+)(?:-(\d+))?`;
const SYMBOL_CITE = new RegExp(String.raw`\x60([^\x60\n]{1,80})\x60\s*\((${PATH}):${RANGE}\)`, 'g');
const BARE_CITE = new RegExp(String.raw`(?<![\w/.-])(${PATH}):${RANGE}(?![\d-])`, 'g');
const COMMENT_LINE = /^\s*(\/\/|\/\*|\*|#|<!--)/;

function readAt(root, rev, path) {
  if (rev) {
    try {
      return execFileSync('git', ['show', `${rev}:${path}`], { cwd: root, stdio: ['ignore', 'pipe', 'ignore'] }).toString();
    } catch {
      return null;
    }
  }
  const full = join(root, path);
  return existsSync(full) ? readFileSync(full, 'utf8') : null;
}

// What must appear in the cited lines. For a symbol path the last segment:
// `AgentOrchestrator.runTurn` is defined as `runTurn(`. For anything else in
// backticks (a signature, an expression) any identifier of 3+ chars in it.
const SYMBOL_PATH = /^[A-Za-z_$][\w$]*(?:[.#:]+[A-Za-z_$][\w$]*)*(?:\(\))?$/;
function needles(symbol) {
  if (SYMBOL_PATH.test(symbol.trim())) {
    const parts = symbol.trim().replace(/\(\)$/, '').split(/[.#:]/).filter(Boolean);
    return [parts[parts.length - 1]];
  }
  const ids = symbol.match(/[A-Za-z_$][\w$]{2,}/g);
  return ids ?? [symbol];
}

// Repo files whose path ends with the cited (shortened) path.
function suggestPaths(root, rev, path) {
  try {
    const args = rev ? ['ls-tree', '-r', '--name-only', rev] : ['ls-files'];
    const all = execFileSync('git', args, { cwd: root, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64 << 20 }).toString().split('\n');
    return all.filter((f) => f.endsWith('/' + path)).slice(0, 5);
  } catch {
    return [];
  }
}

// A URL like http://host:8080/a.ts:5 holds path:line shapes but is never a citation.
const URL_RE = /\b[a-z][a-z0-9+.-]*:\/\/\S+/gi;

export function verifyCitations(text, { root, rev = null }) {
  text = text.replace(URL_RE, ' ');
  const cache = new Map();
  const lines = (path) => {
    if (!cache.has(path)) {
      const body = readAt(root, rev, path);
      cache.set(path, body === null ? null : body.split('\n'));
    }
    return cache.get(path);
  };

  const failures = [];
  const warnings = [];
  const checked = [];
  const claimed = new Set();

  const check = (cite) => {
    const src = lines(cite.path);
    if (src === null) return failures.push({ ...cite, reason: 'file-not-found', suggest: suggestPaths(root, rev, cite.path) });
    const last = src[src.length - 1] === '' ? src.length - 1 : src.length;
    if (cite.start < 1 || cite.end > last || cite.end < cite.start) {
      return failures.push({ ...cite, reason: 'line-out-of-range', fileLines: last });
    }
    const body = src.slice(cite.start - 1, cite.end);
    if (cite.symbol && !needles(cite.symbol).some((n) => body.some((l) => l.includes(n)))) {
      return failures.push({ ...cite, reason: 'symbol-not-in-range', found: body[0]?.trim().slice(0, 120) });
    }
    if (body.every((l) => COMMENT_LINE.test(l) || l.trim() === '')) {
      warnings.push({ ...cite, reason: 'comment-line', found: body[0]?.trim().slice(0, 120) });
    }
    checked.push(cite);
  };

  for (const m of text.matchAll(SYMBOL_CITE)) {
    const start = Number(m[3]);
    const cite = { symbol: m[1], path: m[2], start, end: m[4] ? Number(m[4]) : start };
    claimed.add(m.index + m[0].indexOf(m[2]));
    check(cite);
  }
  for (const m of text.matchAll(BARE_CITE)) {
    if (claimed.has(m.index)) continue;
    const start = Number(m[2]);
    check({ symbol: null, path: m[1], start, end: m[3] ? Number(m[3]) : start });
  }

  return { total: checked.length + failures.length, ok: checked.length, failures, warnings };
}

function main(argv) {
  const arg = (flag) => {
    const i = argv.indexOf(flag);
    return i === -1 ? null : argv[i + 1];
  };
  const root = arg('--root') ?? process.cwd();
  const rev = arg('--rev');
  const file = argv.find((a, i) => !a.startsWith('--') && !['--root', '--rev'].includes(argv[i - 1]));
  // Never block on an open, empty stdin: read it only when asked with "-".
  if (!file) {
    process.stderr.write('usage: cite --root <repo> [--rev HEAD] <answer.md | ->\n');
    process.exit(64);
  }
  const text = readFileSync(file === '-' ? 0 : file, 'utf8');
  const result = verifyCitations(text, { root, rev });
  // The Stop hook rechecks the final answer here when it is not about the session's own folder.
  if (result.total) recordCiteRoot(root);
  process.stdout.write(JSON.stringify(result, null, 2) + '\n');
  process.exit(result.total === 0 ? 2 : result.failures.length ? 1 : 0);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main(process.argv.slice(2));
