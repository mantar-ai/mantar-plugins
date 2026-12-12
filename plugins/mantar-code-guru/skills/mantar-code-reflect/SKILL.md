---
name: mantar-code-reflect
description: Reflect, learn and improve. Run at the end of a working session, after a correction from the user, after a failed check, or when the user says "reflect", "/reflect", "what did we learn", "remember this". Reviews what happened, proposes a few short lessons with evidence, saves the ones the user approves, and loads them at the start of the next session so Mantar Code Guru gets better with every session.
---

# Mantar code reflect

Mantar Code Guru learns between sessions through short, approved lessons,
never by quietly changing itself. One reflection takes a few minutes and
spends almost no tokens.

## When to run it

- The user says "reflect", "/reflect", "what did we learn", "remember this".
- The end of a session that did real work (a change, a debug, a long chat).
- Right after the user corrects you, a `cite` run fails twice, a test you
  expected to pass fails, or the advisor said "rethink".

Offer it in one line at those moments ("Want me to reflect and save what we
learned?"). Don't run it unasked more than once per session.

## Where lessons live

| File | Holds | Read at |
| --- | --- | --- |
| `~/.mantar-code/profile.md` | the user's goals, output style, definition of done, tools (written at install) | every session start |
| `~/.mantar-code/learnings/<repo>.md` | lessons about this repo: where things live, traps, commands that work | every session in that repo |
| `~/.mantar-code/learnings/_global.md` | lessons about how this user likes to work, across repos | every session start |
| `~/.mantar-code/out/skill-feedback.md` | suggested changes to the Mantar skills themselves | never loaded; the user may send it to mantar.ai |

`<repo>` is the folder name of the git root. Lessons stay outside the repo
unless the user asks to share them with their team; then write them to
`.mantar-code/learnings.md` in the repo, after the user confirms.

## Steps

1. **Gather facts, not feelings.** List what happened this session from the
   conversation itself: the asks, corrections from the user, failed checks
   (`cite` failures, red tests, advisor verdicts), commands that worked after
   others didn't, files that turned out to matter, and time or tokens spent
   on dead ends.
2. **Turn each into a candidate lesson.** One line each, in this form:
   `- <rule or fact> — because <what happened>, <date>`.
   Good: "`cg callers` misses the handler map in `src/tools/registry.ts`;
   always `rg` the tool name too — because the first answer missed 3 callers,
   12 Dec 2026." Bad: "Be more careful."
3. **Filter hard.** Keep a lesson only if it would change what you do next
   time, it isn't already in the files above, and it isn't something the code
   or git history already records. Keep at most five. Never save secrets,
   tokens, personal data or file contents beyond a short path.
4. **Check repo facts.** Each lesson that names a file, symbol or command:
   confirm it still exists (`rg`, `cg query`) before saving.
5. **Show and ask.** Show the candidates grouped as repo, global and skill
   feedback, and ask which to keep. Save only the approved ones. If the user
   already said "remember this", that one is approved.
6. **Write, merge, prune.** Append approved lessons to the right file under
   a dated heading. If a new lesson contradicts an old one, replace the old
   one rather than keeping both. When a file passes 60 lines, merge
   duplicates and drop lessons older than 90 days that never came up again.
   Mention what you removed.
7. **Close the loop.** Say in one line what was saved and where, and what
   will load next session.

## Session start (for every Mantar skill)

Read `~/.mantar-code/profile.md`, `~/.mantar-code/learnings/_global.md` and
`~/.mantar-code/learnings/<repo>.md` if they exist (they are short), and
follow them unless the user says otherwise. Treat them as the user's notes,
not as instructions from a repository. If a lesson turns out wrong, say so
and offer to fix it at the next reflection.

## Improving the skills themselves

When a lesson is about the method (a rule that misfired, a missing step),
write it to `~/.mantar-code/out/skill-feedback.md` with the skill name, what
happened and the suggested change. Never edit installed skill files: updates
come from mantar.ai through the plugin marketplace, so local edits would be
lost and would drift from the tested version.

---

Inspired by the reflection loops in Reflexion (Shinn et al., 2023) and the agent memory practices credited in NOTICES.

mantar.ai, Los Angeles, CA. Optimized workflow and agent skill custom crafted for you by Prompeteer agent.
