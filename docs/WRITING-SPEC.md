# Writing spec for Mantar Code Guru skills

Every skill in `plugins/mantar-code-guru/skills/` follows this spec. It is for
the people and agents who write the skills; it does not ship to users.

## Own words, every rule kept

- Rewrite in Mantar's own words. Never paste a sentence from a source. Code
  examples may keep their logic but get our own names and comments.
- Keep 100% of the source's content: every rule, step, threshold, number,
  command, red flag, excuse-and-answer pair, technique, routing decision,
  output format and the lesson of every example. Numbers, flags, file names
  and commands stay exact.
- Merging two source items into one sentence is fine if both are still
  plainly there.
- Where a source points to its own sibling skill (for example
  `superpowers:test-driven-development`), point to the Mantar equivalent:
  `mantar-tdd`, `mantar-verify`, `mantar-debug`, `mantar-code-decode`,
  `mantar-code-explain`, `mantar-code-video`, `mantar-code-diagram`.
- Where a source names a tool path that the Mantar setup replaces, use ours:
  `~/.mantar-code/bin/<tool>` (installed by `mantar-code-setup`).

## Coverage map (required)

For each source ledger `<SRC>.jsonl`, write
`coverage/maps/<SRC>.json` (repo root):

```json
{ "DBG-001": "skills/mantar-debug/SKILL.md#Find why it breaks before you change anything" }
```

- Key: every ledger id, none missing.
- Value: `<path relative to the plugin root>#<an exact phrase, 4 to 12
  words, copied from the target file>` showing where the item now lives.
  The test fails if the phrase isn't in that file.
- An item that is deliberately left out (license text, a broken link, a
  source bug) maps to `"OMITTED: <reason>"`. Use this rarely; every omission
  is listed in the release notes.

## Voice and format

- US English. Plain, direct sentences. Second person. No hype, no filler.
- Headings in sentence case. Tables only where they compare things.
- SKILL.md frontmatter: `name` (kebab-case, matches the folder) and
  `description` (what it does and when to use it, under 1,024 characters).
- Keep SKILL.md under about 500 lines; move long detail into
  `references/<topic>.md` inside the skill folder and link it.
- Token savings are part of the method: tell the reader to send wide reads to
  the `mantar-code-reader` worker and ask for `path:line` facts back, and to
  ask `mantar-code-advisor` at most twice (plan, final answer).
- Skills must work in any tool that reads Agent Skills (Claude Code, Codex,
  Cursor, Copilot, Gemini CLI). Don't rely on Claude-only tools without a
  fallback sentence.

## Footer (every SKILL.md, last lines, exactly)

```
---

Inspired by the work of <authors and projects>, <license>. See NOTICES.

mantar.ai, Los Angeles, CA. Optimized workflow and agent skill custom crafted for you by Prompeteer agent.
```
