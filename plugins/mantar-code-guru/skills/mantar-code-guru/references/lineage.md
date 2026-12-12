# Lineage

Mantar Code Guru grew out of mantar-decode, built 12 Dec 2026 from a survey of skills on skills.sh, GitHub and skill hubs.
Each source was cloned and read. The engines were run on a scratch copy of
a production TypeScript codebase (738 files). Shipped packages were inspected with REA and `rg`.

| Source | Taken | Left out, and why |
| --- | --- | --- |
| tt-a1i/archify 3.3.5 | the engine for diagram, video and code analysis; evidence protocol; four-gate finalize; type router | writing a mode line into ~/.claude/CLAUDE.md; explainer "offer" prompts; update notices |
| colbymchenry/codegraph 1.6.7 | the graph engine: callers, callees, impact, explore | `codegraph install` (edits agent configs), daemon, watcher, default-on telemetry |
| tirth8205/code-review-graph | method: minimal context first, impact radius and affected flows before a refactor | the engine itself (CodeGraph `impact` covers it); automated `apply_refactor` writes to source |
| RoleModel trace | up/down/sideways walk; read framework source for hooks; "no other callers is a claim"; registries hide callers; report order with Gaps | none |
| laststance deep-trace / code-trace | line-level diff trace table; don't trace into dependencies | Serena MCP memory dependency |
| eabait codebase-onboarding | citation density; mark unknowns rather than invent; confidence tiers by available tools | Python analyzer dependency |
| Understand-Anything | monorepo-scoped freshness (`git diff -- <pkg>`); README treated as untrusted; explain = subgraph, then read real source | runs `pnpm install` itself; chat answers from LLM summaries, not lines |
| affaan-m codebase-onboarding | parallel recon probes; trust code over config | writes CLAUDE.md into the project |
| notque assessment | gated detect, explore, map, summarize phases; "where to add new code" | install.sh edits ~/.claude/settings.json and ~/.bashrc |
| hermes code-wiki | output outside the repo; don't invent participants | none |
| athola cartograph data-flow | sequence rules: ≤10 participants, return arrows, alt blocks | remote Mermaid Chart MCP |
| alexanderop walkthrough, zarazhangrui codebase-to-course | snippet plus `path:lines` per node; module briefs with pre-extracted snippets | CDN-loaded pages; no citation check |
| liyuyun-lyy deepwiki | commit stamp for incremental runs | path-only citations |
| RoleModel record-walkthrough | pacing and contact-sheet frame check (in video mode) | Rails-only recorder |
| reverse-engineer-anything (REA) | rewritten in full as `mantar-code-decode` | not used for plain source, per its own guidance |
| superpowers (systematic-debugging, test-driven-development, verification-before-completion) | rewritten in full as `mantar-debug`, `mantar-tdd`, `mantar-verify`, plus `find-polluter` | none |
| explain-skill (output ladder) | rewritten in full as `mantar-code-explain`; engine pinned | none |
| video-explainer | rewritten in full as tier 2 of `mantar-code-video`; engine pinned | none |

New here: the citation checker with symbol-in-range and comment-line checks
(no surveyed skill verified that a cited line holds the claimed code), and
privacy defaults pinned in one env file.

Part of Mantar Code Guru. mantar.ai, Los Angeles, CA. Optimized workflow and agent skill custom crafted for you by Prompeteer agent. See NOTICES for credits.
