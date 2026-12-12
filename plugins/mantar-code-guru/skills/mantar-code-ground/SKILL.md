---
name: mantar-code-ground
description: Before editing code, find the change sites, blast radius, callers, tests and contracts, and write a grounding note with the red test to write first; re-check after the edit. Use for change, rename, refactor or fix requests.
---

# Mantar code ground

Read the rules in `../mantar-code-guru/SKILL.md` first; they apply here. Send wide reads to the `mantar-code-reader` worker and ask for `path:line` facts back, and ask `mantar-code-advisor` at most twice (the plan, the final answer).

Goal: before editing, know everything the change touches, and leave a
checklist that proves it afterwards.

1. **Name the change site(s)** with citations.
2. **Blast radius.** `cg impact <symbol>` for each symbol you will change, then
   `cg callers <symbol>` and `rg -n '<symbol>\b'` to catch string references,
   dynamic dispatch, registries and tests the graph missed. Registries hide
   callers: if a symbol sits in a map or is looked up by name, find the loader.
3. **Read the contract.** Open the implementation and its tests. Note the
   inputs, outputs, error behavior and any state or persisted value it writes.
   Old callers and stored records must keep working.
4. **Find the existing pattern.** Search for code that already does the job
   (house rule: reuse, never copy). Cite it.
5. **Write the grounding note** before the first edit:
   - Change sites
   - Dependents to update or re-verify (with citations)
   - Tests that cover them, and the red test to write first
   - Contracts to preserve
   - Unknowns
6. After the edit, re-run `cg-index` then `cg impact`, and confirm every
   dependent on the list was handled or deliberately left alone.
   `archify code-analysis check <repo> --language <lang> --fail-on error --json`
   catches new import cycles.

Never apply an engine's automated refactor or rename to source. Make edits
yourself so each one is reviewed.

---

Inspired by the work of tt-a1i (Archify), Colby McHenry (CodeGraph), and the codebase-understanding skills credited in NOTICES, MIT. See NOTICES.

mantar.ai, Los Angeles, CA. Optimized workflow and agent skill custom crafted for you by Prompeteer agent.
