---
name: mantar-code-trace
description: Trace one path through code from entry point to effect (a request, job, event, UI action or value), every hop cited, with branches and gaps named. Use for "trace this request", "how does data get from X to Y".
---

# Mantar code trace

Read the rules in `../mantar-code-guru/SKILL.md` first; they apply here. Send wide reads to the `mantar-code-reader` worker and ask for `path:line` facts back, and ask `mantar-code-advisor` at most twice (the plan, the final answer).

Goal: one path, entry to effect, every hop cited, gaps named.

1. **Pick the seed:** a route, CLI command, job, event, UI action or symbol.
2. **Walk in three directions:**
   - **Up** to a real entry point: an HTTP route, CLI command, queue consumer,
     cron or UI event. A function is not an entry point.
   - **Down** to the effect: a database write, external call, file, emitted
     event or response.
   - **Sideways** to what the path depends on: auth and permission checks,
     middleware, validation, retries, feature flags, error handling.
3. **Instruments:** `cg callees` and `cg callers` hop by hop, `cg node` to read
   each hop with line numbers, and `rg` for string-keyed dispatch (route tables,
   handler maps, event names). When a framework calls your code (hooks,
   decorators, DI), read the framework's installed source in `node_modules` or
   site-packages to confirm the call; never assume it. Don't trace further into
   dependencies than that.
4. **Branches:** at each real fork (success vs error, flag on vs off), follow
   the main path and list the other branch with its condition and citation.
   Ask the user which branch to follow if the request is ambiguous.
5. **Report** in this order:
   - A compact stack (one line per hop: `` `symbol` (path:line) `` plus what
     the hop does)
   - The walkthrough in prose, three to eight sentences
   - **Branches**: forks not taken, with their conditions
   - **Gaps**: hops you could not resolve statically, and where you looked
   - **Go deeper**: two or three next questions worth asking
6. For a line-level trace of a diff, use a table: File:Line | Code | Trigger |
   Data in → out. Never abbreviate file names.
7. Run the checker (rule 3 in `mantar-code-guru`). Offer a sequence diagram (`mantar-code-diagram`).

---

Inspired by the work of tt-a1i (Archify), Colby McHenry (CodeGraph), and the codebase-understanding skills credited in NOTICES, MIT. See NOTICES.

mantar.ai, Los Angeles, CA. Optimized workflow and agent skill custom crafted for you by Prompeteer agent.
