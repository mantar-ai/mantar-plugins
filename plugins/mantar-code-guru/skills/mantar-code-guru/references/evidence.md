# Evidence

## Citation forms

- `` `symbol` (path:line) `` or `` `symbol` (path:start-end) ``: the checker
  confirms the file exists at the revision, the range is inside the file, and
  the last identifier segment of `symbol` appears in the range
  (`AgentOrchestrator.runTurn` must contain `runTurn`).
- `path:line` or `path:start-end`: existence and range only. Use it for lines
  that don't name a symbol.

Cite where the name appears. A call made from inside `foo` is cited as
`` `bar` (file:LINE_OF_CALL) ``, and `foo` is cited at its own definition line.
Citing `` `foo` `` at the call line fails, because `foo` isn't on that line.

## The checker

```bash
~/.mantar-code/bin/cite --root <repo> --rev HEAD answer.md   # "-" reads stdin
```

Exit 0: all citations resolve. Exit 1: at least one failure (listed with
`reason`: `file-not-found`, `line-out-of-range`, `symbol-not-in-range`; a
`file-not-found` on a shortened path lists the full path in `suggest`).
Exit 2: no citations found. Exit 64: no answer file given (it never waits on
stdin).

When backticks hold a signature or expression instead of a symbol name, the
checker accepts the citation if any identifier in it appears in the range.
Warnings: `comment-line` means every cited line is a comment. Cite the code
instead.

Use `--rev HEAD` so citations are checked against committed bytes. If the
worktree is dirty and the answer is about the uncommitted code, omit `--rev`
and say so in the coverage line.

## Coverage line

End every answer with one line, e.g.:
`Coverage: TypeScript under server/ and shared/ indexed at a15ad56; client/ not
indexed; dispatch through HANDLERS resolved by reading the map; 0 citation
failures.`

## Observed, inferred, unknown

- Observed: you read the line.
- Inferred: follows from lines you read but no single line says it. Mark it
  "inferred".
- Unknown: needs runtime, config values or people. Say what would settle it.

---

Part of Mantar Code Guru. mantar.ai, Los Angeles, CA. Optimized workflow and agent skill custom crafted for you by Prompeteer agent. See NOTICES for credits.
