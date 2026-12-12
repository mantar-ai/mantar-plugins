# Engines

They run locally from `~/.mantar-code/engines/`, through the executables in
`~/.mantar-code/bin/` (`cg`, `cg-index`, `archify`, `cite`).
Each sets the privacy flags itself (`~/.mantar-code/bin/_env`), so it works from any fresh shell.

| Engine | Pinned | Gives you | Does not verify |
| --- | --- | --- | --- |
| CodeGraph | 1.6.7, per-platform build (bundled Node, Rust kernel, Tree-sitter WASM) | symbol index, callers, callees, impact, one-shot explore with line-numbered source; 30+ languages | that a hit is relevant (`explore` is noisy); direct test callers in `callers`; anything behind string-keyed dispatch |
| Archify | 3.3.5, commit e49d268e (MIT) | 11 diagram renderers, code-analysis leads (cycles, hubs, complexity), story video/SVG/stage; four-gate `finalize` | that a cited line holds the claimed code; it only checks that the line exists |

## Commands used by this skill

CodeGraph (`cg`, run inside the repo):
- `cg-index <repo>`: `init --yes --local-only` the first time, `sync` after. No
  prompts, no hooks, `.codegraph/` ignored by itself.
- `cg status .` · `cg files` · `cg query <name>` · `cg node <name>` ·
  `cg callers <sym>` · `cg callees <sym>` · `cg impact <sym>` ·
  `cg explore "<question>"` · `cg context "<task>"`
- `cg uninit .` removes the index.

Archify (`archify`):
- `archify doctor` checks every renderer.
- `archify code-analysis prepare <repo> --out <dir> --language ts|py|java|go|rust|c|cpp`
- `archify code-analysis check <repo> --language <l> --fail-on error --json`
- `archify finalize <type> <in.json> <out.html> --repo-root <repo> --json --no-update-notice`
- `archify export-svg <type> <in.json> <out.svg>`
- `archify story scan|draft|video|svg|stage …` (see `mantar-code-video`)
- `archify code-analysis task … --question` gives orientation only (facts
  "unverifiable" without a function pin); don't use it as an answer.

## Privacy defaults (set by `~/.mantar-code/bin/_env`)

- `CODEGRAPH_TELEMETRY=0 DO_NOT_TRACK=1`: CodeGraph telemetry is on by default
  in the shipped build and sends a machine id.
- `CODEGRAPH_NO_UPDATE_CHECK=1`: it otherwise queries registry.npmjs.org.
- `CODEGRAPH_NO_DAEMON=1 CODEGRAPH_NO_WATCH=1`: no background processes.
- `ARCHIFY_UPDATE_CHECK_DISABLED=1`: `finalize` otherwise checks a release
  manifest.
- Never run `codegraph install` (it edits agent configs) or Archify's
  `pr attach` without the user asking.

## Two more engines, for narrated video

| Engine | Pinned | Used by |
| --- | --- | --- |
| explain-skill (undefined-ui, MIT) | commit 8bbc1afa96c3f687ff8dbf57369175405621ebdc, at `~/.mantar-code/engines/explain-skill/` | `mantar-code-explain`: diagram sheet, interactive HTML and the 3Blue1Brown-style narrated video |
| video-explainer (Peter Yang, MIT) | commit be2f729161585be2482f6a5699e8cfb47da3daeb, at `~/.mantar-code/engines/video-explainer/` | `mantar-code-video`: the narrated 1-minute explainer in Motion, Illustrated or 3D style |

Their own setup scripts download their Python and media dependencies the
first time a video is made. Mantar setup only clones them at the pinned
commit; it never runs them.

## Install or repair

Run `~/.mantar-code/bin/mantar-code-setup`. It copies the tools into
`~/.mantar-code/bin/` and installs Archify 3.3.5 (commit `e49d268e`), the
CodeGraph 1.6.7 package for this platform (macOS or Linux, arm64 or x64;
Windows through WSL), explain-skill and video-explainer at their pinned
commits, all into `~/.mantar-code/engines/`, never into a project. It keeps
what is already there, so re-running it is safe. It needs Node 18+, git and
npm. Story video and Archify's browser check also need a local Chrome.

Before moving any engine to a newer version, re-run the evals and read the
new version's telemetry and update-check code.

---

Part of Mantar Code Guru. mantar.ai, Los Angeles, CA. Optimized workflow and agent skill custom crafted for you by Prompeteer agent. See NOTICES for credits.
