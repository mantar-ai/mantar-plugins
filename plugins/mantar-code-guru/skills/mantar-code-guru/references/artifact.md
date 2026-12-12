# Shipped artifacts: quick start

Goal: explain what a shipped thing does when its source isn't available, or
when what ships may differ from the source.

Use this mode for an installed app, an Electron `.asar`, an npm or PyPI
tarball, a compiled CLI, a `.node` addon, an APK or IPA, a WASM module, a
firmware image or a HAR capture. For ordinary source, use the other modes.

1. **Load `mantar-code-decode`** and follow its routing. Common first calls:
   - extracted JS, a package `dist/`, or an `.asar`:
     `analyze_javascript_application` with `detail: "summary"` and, for big
     trees, `source_paths` for the files that matter
   - a native binary or addon: `open_binary`, then focused tools

   If the REA MCP server isn't installed, skip this step: do
   steps 2 to 5 with `rg` and Read on the unpacked files, and say in the
   coverage line that REA was not used.
2. **Get the real artifact**, not the repo: `npm pack <pkg>@<version>` into a
   new empty directory, and check for per-platform packages in
   `optionalDependencies`, where the real code often lives. Never run the
   artifact's install scripts.
3. **REA's static coverage is partial.** Its request extraction can miss
   network calls made through injected clients. Corroborate every
   network, telemetry or file-write claim with `rg` over the shipped files, and
   cite `path:line` in the artifact.
4. **Compare ship to source** when both exist: the claims the README makes
   ("100% local", "no telemetry") against what the shipped code does. Report
   any mismatch as a finding.
5. Report findings as observed (read in the artifact), inferred (static
   reasoning) or unknown, with REA Evidence IDs where REA produced them. Close
   any native session with `close_binary`.

Worked example (12 Dec 2026): the CodeGraph 1.6.7 README says "100% local",
but the shipped `lib/dist/telemetry/index.js:263` turns telemetry on by default
and posts to `telemetry.getcodegraph.com` with a machine id. REA's JS analysis
saw the module but resolved no request; `rg` found the endpoint and the default.

---

Part of Mantar Code Guru. mantar.ai, Los Angeles, CA. Optimized workflow and agent skill custom crafted for you by Prompeteer agent. See NOTICES for credits.
