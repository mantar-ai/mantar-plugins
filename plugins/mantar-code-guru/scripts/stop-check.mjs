// Mantar Code Guru (mantar.ai) Stop hook: an outside check on the final answer.
// Runs the citation checker on Claude's last message in the session's git repo,
// and in the repos `cite` checked in the last two hours (cite-roots.mjs), so an
// answer about a worktree or another repo passes where it was written.
// If any path:line citation fails, it sends the answer back once with the fixes;
// a second stop is always allowed, so it can never loop.
import { execFileSync } from 'node:child_process';
import { verifyCitations } from './verify-citations.mjs';
import { recentCiteRoots } from './cite-roots.mjs';

let input = '';
process.stdin.on('data', (d) => (input += d));
process.stdin.on('end', () => {
  let hook;
  try { hook = JSON.parse(input); } catch { return; }
  if (hook.stop_hook_active || !hook.last_assistant_message) return;
  let root;
  try {
    root = execFileSync('git', ['rev-parse', '--show-toplevel'], { cwd: hook.cwd, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
  } catch { return; } // not a git repo: nothing to check against
  const roots = [root, ...recentCiteRoots().filter((r) => r !== root)];
  const results = roots.map((r) => verifyCitations(hook.last_assistant_message, { root: r }));
  if (results.some((r) => !r.total || !r.failures.length)) return;
  // Report against the session's own repo: the one the fix suggestions refer to.
  const result = results[0];
  const lines = result.failures.map((f) => {
    const where = `${f.path}:${f.start}${f.end !== f.start ? `-${f.end}` : ''}`;
    const fix = f.suggest?.length ? ` (use ${f.suggest.join(' or ')})` : '';
    return `- ${f.symbol ? `\`${f.symbol}\` ` : ''}${where}: ${f.reason}${fix}`;
  });
  process.stdout.write(JSON.stringify({
    decision: 'block',
    reason: `Mantar Code Guru citation check: ${result.failures.length} of ${result.total} citations failed in your last answer.\n${lines.join('\n')}\nFix each one with the full repo-relative path and the line where the symbol appears, then send the whole corrected answer again, ending with "Citations checked: ${result.total} of ${result.total} pass." only if they now do.`,
  }));
});
