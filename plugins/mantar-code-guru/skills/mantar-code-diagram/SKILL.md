---
name: mantar-code-diagram
description: Draw a verified architecture, sequence, workflow, dataflow, lifecycle, ERD, class, tree, timeline or waterfall diagram from real code with Archify, every element pinned to a line at a fixed commit and checked in a browser.
---

# Mantar code diagram

Read the rules in `../mantar-code-guru/SKILL.md` first; they apply here. Send wide reads to the `mantar-code-reader` worker and ask for `path:line` facts back, and ask `mantar-code-advisor` at most twice (the plan, the final answer).

Goal: a diagram of a real system that Archify has verified: every primary
element pinned to a line at a fixed commit, and the page checked in a real
browser.

1. **Pick the type** from the question:
   - which parts exist and how they connect: `architecture`
   - who calls whom, in what order: `sequence`
   - steps and decisions: `workflow`
   - how data moves and transforms: `dataflow`
   - states and transitions: `lifecycle`
   - tables and relations: `erd`; types and inheritance: `class`
   - hierarchy: `tree`; events over time: `timeline`; spans and latency: `waterfall`
2. **Trace first.** Build the content from `mantar-code-trace` or `mantar-code-explore`, not from
   memory. Every participant, component, node or state you draw comes from a
   line you read.
3. **Author the JSON.** Start from the closest file in
   `~/.mantar-code/engines/archify-3.3.5/examples/*.<type>.json`, with the schema in
   `~/.mantar-code/engines/archify-3.3.5/schemas/<type>.schema.json`. Required:
   - `meta.output`: a relative `.html` name
   - `meta.repository`: `{ "url": <credential-free https or ssh origin>,
     "link_mode": "local-only" | "web", "revision": <40-char HEAD sha> }`. The
     repo needs an `origin` remote. Use `web` only when the commit is pushed.
   - `sources` on primary elements (at most 3 ranges each). Relationships and
     messages carry none: cite the call site on the element that owns it.
   - At most about 10 participants in a sequence; return arrows use
     `"variant": "return"`.
   - For complex authoring rules, read `~/.mantar-code/engines/archify-3.3.5/references/repository-authoring.md`
     and `authoring-contract.md`.
4. **Finalize:**
   `archify finalize <type> d.json d.html --repo-root <repo> --json --no-update-notice`
   runs validate, deliver, check and a headless-browser check. Pass means all
   four gates say `pass` and `repositoryReferences.status` is `verified`. On
   failure, read the diagnostics' `supportedFixes`, fix, and rerun. Three
   rounds at most, then report what is still failing.
5. **Close Archify's gap.** Archify confirms each cited line exists, not that it
   holds the code you drew. Write each element as `` `label` (path:line) `` in
   a scratch file and run `~/.mantar-code/bin/cite`, or check each `sources` line by reading it.
6. Deliver the HTML path (and `archify export-svg` for a static image). Keep
   outputs in `~/.mantar-code/out/<repo>/`, not in the repo.

No headless Chrome? `finalize` reports `browser-check` as not run. Say so; don't
claim a visual pass.

---

Inspired by the work of tt-a1i (Archify), Colby McHenry (CodeGraph), and the codebase-understanding skills credited in NOTICES, MIT. See NOTICES.

mantar.ai, Los Angeles, CA. Optimized workflow and agent skill custom crafted for you by Prompeteer agent.
