---
name: mantar-code-ask
description: Answer one question about code (how does X work, where is Y, who calls Z, is X used) directly, with every claim pinned to a checked path:line citation and absence reported with where you looked.
---

# Mantar code ask

Read the rules in `../mantar-code-guru/SKILL.md` first; they apply here. Send wide reads to the `mantar-code-reader` worker and ask for `path:line` facts back, and ask `mantar-code-advisor` at most twice (the plan, the final answer).

Goal: a direct answer to one question, every code claim pinned to a line that
the checker has confirmed.

1. **Restate the question as what must be true in code** ("X calls Y", "value
   V is written by W", "config C turns on F").
2. **Locate** with the cheapest tool that can answer:
   - a known name: `cg query <name>`, `cg node <name>` (source plus callers and
     callees), or `rg -n '<name>\b'`
   - a concept: `cg explore "<question>"`. Its output mixes signal and noise
     (unrelated schema symbols show up); treat each hit as a lead only.
   - who calls / what it calls: `cg callers <symbol>`, `cg callees <symbol>`.
     `callers` can omit test files that call the symbol directly; run `rg` on the
     symbol too when tests matter.
3. **Read** the lines you will cite, plus enough around them to see the
   condition, the fallback and the error path.
4. **Answer first**, in one or two sentences, then the evidence as short bullets
   in the `` `symbol` (path:line) `` form. Separate what you read from what you
   infer ("inferred:"). Unanswerable from code? Say what would settle it (a
   runtime log, a config value, a person).
5. **Not found** is an answer: list the names and patterns you searched, the
   tools, and the folders covered.
6. Run the checker (rule 3 in `mantar-code-guru`) and add the coverage line (rule 8 in `mantar-code-guru`).

---

Inspired by the work of tt-a1i (Archify), Colby McHenry (CodeGraph), and the codebase-understanding skills credited in NOTICES, MIT. See NOTICES.

mantar.ai, Los Angeles, CA. Optimized workflow and agent skill custom crafted for you by Prompeteer agent.
