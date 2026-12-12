---
name: mantar-code-explore
description: Map an unfamiliar repo so a newcomer can find their way in 10 minutes: entry points, modules, data, one request end to end, where to add code, risks and unknowns, every claim cited and checked. Use for "onboard me", "explain this codebase", "where do I start".
---

# Mantar code explore

Read the rules in `../mantar-code-guru/SKILL.md` first; they apply here. Send wide reads to the `mantar-code-reader` worker and ask for `path:line` facts back, and ask `mantar-code-advisor` at most twice (the plan, the final answer).

Goal: a reader who has never seen the repo can find their way in 10 minutes.

1. **Pin and size it.** `git rev-parse HEAD`, `git status --short`, file counts
   by language. Note a dirty worktree in the answer.
2. **Recon in parallel** (Glob, Grep, Read; subagents for big repos, each with
   one probe): package manifests and workspaces; entry points (servers, CLIs,
   workers, routes, `main`/`bin`); framework and build config; test layout;
   data layer (schema, migrations, ORM models); deploy and CI. Trust code over
   config and config over docs.
3. **Index.** `cg-index <repo>`, then `cg status .` and `cg files`. Use
   `cg query <name>` to find the hubs your recon named.
4. **Health leads (TS, Python, Java, Go, Rust, C/C++).**
   `archify code-analysis prepare <repo> --out ~/.mantar-code/out/<repo>/ca --language <lang>`
   gives import cycles, hubs and complexity hotspots with `path:line`. Each lead
   is a pointer: open it and confirm before repeating it.
5. **Write the map** with these sections, each with citations:
   - What it is (two sentences, from code, not the README pitch)
   - Entry points
   - Main modules and what each owns
   - Where data lives and how it changes
   - One request end to end (run `mantar-code-trace` on the most important path)
   - Where to add new code, by kind of change
   - Risks and hotspots (cycles, giant functions, untested paths)
   - Unknowns: things you could not settle from the code
6. Offer, don't force, a diagram (`mantar-code-diagram`) of the module map.
7. Run the checker (rule 3 in `mantar-code-guru`) and add the coverage line (rule 8 in `mantar-code-guru`).

For monorepos, explore one package at a time. Scope git freshness checks to it
(`git diff --name-only <rev> -- <package>`) so changes in sibling packages
don't mark it stale.

---

Inspired by the work of tt-a1i (Archify), Colby McHenry (CodeGraph), and the codebase-understanding skills credited in NOTICES, MIT. See NOTICES.

mantar.ai, Los Angeles, CA. Optimized workflow and agent skill custom crafted for you by Prompeteer agent.
