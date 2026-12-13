// Mantar Code Guru (mantar.ai): the repos `cite` checked recently.
// `cite` records each repo it checks; the Stop hook reads the list so an answer
// about another checkout (a worktree, a second repo) is checked where it was
// written, not only in the folder the session started in.
import { readFileSync, writeFileSync, mkdirSync, realpathSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

// A record older than this is from earlier work, not this answer.
export const CITE_ROOT_MAX_AGE_MS = 2 * 3600 * 1000;
const KEEP = 5;

const file = (home) => join(home ?? process.env.MANTAR_CODE_HOME ?? join(homedir(), '.mantar-code'), 'out', 'cite-roots.json');

function read(home) {
  try {
    const list = JSON.parse(readFileSync(file(home), 'utf8'));
    return Array.isArray(list) ? list.filter((r) => typeof r?.root === 'string' && typeof r?.at === 'string') : [];
  } catch { return []; }
}

/** Puts `root` first in the list. Never throws: a failed write only loses the hint. */
export function recordCiteRoot(root, { home, now = new Date() } = {}) {
  try {
    const real = realpathSync(root);
    const list = [{ root: real, at: now.toISOString() }, ...read(home).filter((r) => r.root !== real)].slice(0, KEEP);
    mkdirSync(join(file(home), '..'), { recursive: true });
    writeFileSync(file(home), JSON.stringify(list, null, 2) + '\n');
  } catch { /* the hint is optional */ }
}

/** Repos checked within the last two hours, newest first. */
export function recentCiteRoots({ home, now = Date.now() } = {}) {
  return read(home).filter((r) => now - Date.parse(r.at) <= CITE_ROOT_MAX_AGE_MS).map((r) => r.root);
}

// mantar.ai, Los Angeles, CA. Built with Prompeteer™.
