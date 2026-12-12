---
name: mantar-code-decode
description: Decode shipped software when no source explains it. Covers apps, npm and other packages, native and managed binaries, firmware, Android APKs, browser pages, Electron runtimes and recorded captures, using the REA MCP server's tools. Use to explain what a shipped build really does, check a vendor claim against the shipped files, compare two versions, decompile a function, trace a feature, or guide a rebuild. Triggers include "reverse engineer", "decode this app", "what does this binary do", "does this package phone home", "compare these versions", "decompile". For a complete source repository, use mantar-code-explore, mantar-code-ask or mantar-code-trace instead.
---

# Mantar code decode

The analysis tools come from the REA MCP server (the `rea-agents` package).
This skill is the method: which tool to reach for, in what order, and how to
report what the tools found without overclaiming.

If the REA tools are not connected, follow
[connection and recovery](references/connection-and-recovery.md). If REA
can't be connected at all, fall back to plain files: run `npm pack <package>`
inside a new, empty directory, unpack the tarball there, and read it with
`rg` and Read. Then state in the coverage line of your answer that REA was
not used, and label every finding as a shell observation, not REA Evidence.

## When to use it

Reach for REA when a claim rests on something you can't read as source: a
shipped binary or package, decompiled code, passive runtime evidence from the
running app, or a comparison of behavior that the available source does not
settle.

When the user has a complete source repository and wants to know how it
works, don't use REA. Use the normal repository tools with
`mantar-code-explore`, `mantar-code-ask` or `mantar-code-trace`, and don't run any REA readiness or provider commands
for that work.

## Corroborate network and file claims with rg

Mantar's own testing found that REA's static JavaScript pass can miss
network calls made through injected clients (a client object handed in at
runtime rather than imported). So before you report any claim about network
calls, telemetry or file writes, search the shipped files with `rg` and cite
the exact `path:line` in the artifact you deliver.

Example: the CodeGraph 1.6.7 README says "100% local", yet the shipped file
`lib/dist/telemetry/index.js:263` turns telemetry on by default. The static
pass alone would not have shown that.

## Connect only when needed

Adding this skill gives you instructions only. It does not register the REA
MCP server, does not install any analysis engine, and does not add tools to
an agent session that is already running.

When REA tools are present and nothing suggests their registration is stale,
go straight to the target. Don't run diagnostics or setup at the start of
every investigation. Work from the connected server's real tool list and
input schemas, not from this text: a skill copied from the repository's main
branch can describe tools that an older npm release of the server lacks. If
the server doesn't advertise retained references, keep the full inline
Evidence records.

When tools are missing, the client blocks a call, or a needed provider is
unavailable, read [connection and recovery](references/connection-and-recovery.md).
Name the actual blocker, keep doing whatever supported work still helps, and
return to the user's original question once the repair is done. Client
approval, shell PATH, server registration and engine availability each have
their own fix, so don't rerun the whole setup for every one of them.

Use an installed `rea` CLI when there is one. If there isn't, and fetching the
REA package is inside what the user authorized, run `npx -y rea-agents@latest`
wherever the docs say `rea`. Any configuration repair begins with a
read-only setup plan: show the paths, the backups and any skill replacement
before you apply changes the user has authorized. Keep the user's existing
approval and target-execution boundaries intact. REA setup never installs or
upgrades other software, so Node.js, npm, Homebrew, Java, Ghidra, IDA, JADX,
Binwalk and Unblob are always the user's to supply.

## Route the target first

Pick the first tool from the target the user gave you. `open_binary` sets the
active target for native and archive work. Target-free tools take their own
explicit path or endpoint and need no active target.

| Target | First tool |
| --- | --- |
| ASAR, or an extracted JavaScript or Electron tree | `analyze_javascript_application` |
| Member inventory of a ZIP, APK, IPA, MSIX, AppX or DMG | `open_binary` on the local path; add `inspect_artifact` when its graph and findings help |
| Android APK code, classes, methods or incoming references | `inspect_android_package`, then the focused Android tools the server advertises |
| Managed PE/CLI assembly | `inspect_managed_artifact` |
| Firmware image | `inspect_firmware_regions` when advertised; `extract_firmware` when extraction is asked for |
| .NET NativeAOT PE or ELF | native Ghidra analysis |
| A user-owned browser page that is already open | `list_browser_targets` |
| A retained HAR or native mitmproxy capture | `inspect_web_network_capture` |
| A user-owned Electron runtime that is already open | `list_electron_targets` |
| An explicit local EVM bytecode carrier | `inspect_evm_interface` |
| An explicit Linux ELF file, read offline | `inspect_binary_layout` |
| A supplied Linux x86-64 ELF core | `inspect_recorded_crash` |
| PE resource trees and static icon group references | `inspect_pe_resources` |
| Native executable, library or analysis database | `open_binary`, then focused analysis tools |

Details for each row:

- **APK.** Code questions go down the Android route. If the user only wants
  the list of files inside the APK, that is still the archive route above.
- **Firmware.** Give `extract_firmware` a new absolute output directory that
  the caller picks. Both firmware tools rely on Binwalk or Unblob that the
  caller supplies, on Linux. See the
  [firmware guide](https://github.com/morluto/rea/blob/main/docs/firmware-analysis.md).
- **NativeAOT.** The native code can still produce pseudocode. For optional
  metadata recovery, use the NativeAOT section of
  [native and artifacts](references/native-and-artifacts.md); that recovery
  only works within a supported host and layout boundary.
- **HAR and mitmproxy captures.** Pick the original record ordinals when that
  helps, and read the producer fields plus the byte and number sidecars. The
  capture is read offline: never fetch a recorded URL, and never claim live
  attribution. The
  [historical captures guide](https://github.com/morluto/rea/blob/main/docs/web-network-captures.md)
  lists the exact upstream profile and which credentials are left out.
- **EVM bytecode.** Pass `raw` or `hex` encoding as the caller chooses. Keep
  both the carrier digest and the decoded digest. Selectors, argument strings
  and mutability are inferred candidates, not facts. The tool does no chain
  lookup and never runs the target. See the
  [EVM bytecode guide](https://github.com/morluto/rea/blob/main/docs/evm-bytecode.md).
- **ELF layout.** Use it for layout, symbols, relocations or static
  mitigation evidence. It needs no active target and runs on pwntools the
  caller supplies, without opening a disassembler database. Keep its raw
  locations and its stated inference and coverage limits. See the
  [offline binary guide](https://github.com/morluto/rea/blob/main/docs/binary-diagnostics.md).
- **ELF core.** It reads every recorded thread, every raw note and every
  source-bound register without a live target. A PID in the core is history;
  it never picks a live process. Ask for `include_debugger_context` only when
  core-only mapping candidates would help. See the
  [recorded crash guide](https://github.com/morluto/rea/blob/main/docs/recorded-crashes.md).
- **PE resources.** Pass an explicit path. This tool runs on any host and
  needs no active target or engine. Payloads it can't interpret keep their
  file ranges and SHA-256.
- **Native targets.** After `open_binary`, call `binary_overview` when
  metadata or inventory context would help and the selected provider offers
  it.

### IDA

If the user already has an IDA MCP setup, call `open_binary` with the
original input binary and `provider_id: "ida"`. Never pass an `.idb` or
`.i64` database. The legacy attached profile binds the input already open in
the IDA GUI, matched by SHA-256, and leaves that database open. The modern
headless profile creates its own private database and closes it without
saving. Installation and registration reuse
[mrexodia/ida-pro-mcp](https://github.com/mrexodia/ida-pro-mcp); see the
[IDA provider guide](https://github.com/morluto/rea/blob/main/docs/ida-provider.md).

Once IDA has the target open, go straight to `analyze_function`, pseudocode,
or function and string searches. IDA has no `binary_overview`. Check what the
session offers before you plan a wider workflow. Under the modern profile,
direct callers and unsupported dossier facets stay unknown, and live IDA
results are never replayed from snapshots.

### Which app is "my app"

If the user says "my app" and gives no name, no path, and no target already
picked for this task, ask which app before you search for anything. A path in
an unrelated saved report or a nearby test fixture does not tell you the
user's target. When the user gives a real app name, try to resolve it to one
clear installed artifact; if several match, ask. Never pick an example app
for the user.

### Target-free sessions

In a session with no active target, use `open_binary` to bind any archive,
package or native target whose analysis tool works on the active target.
Never call a tool the server doesn't advertise. To learn why a tool is
unavailable and how to fix it, call `binary_session` with `{}` and read
`result.tool_availability`. The tool list always shows every tool; whether one
works depends on the operation, the target and the host.

## Work summary-first

Begin with the default result and its inline Evidence and graph context.

For a JavaScript application or an ELF layout whose size is large or
unknown, call `analyze_javascript_application` or `inspect_binary_layout` with
`"detail": "summary"`. Then open the retained `parent_evidence_id` with
`inspect_analysis_view`. Page through the module identities and pick the
returned `node_id` before you ask for one item, because one file path can
stand for several graph roles.

- Don't repeat an identical analysis, or a call that was rejected, unless the
  input changed or the blocker is gone.
- Check session state again after a lifecycle change, when knowing the status
  helps.
- Make a focused follow-up only when the result leaves a specific question
  open.

### Oversized and truncated results

If MCP returns `resource_constraint` with `details.resource: "transport"`,
pass the same-session Evidence reference it reports to
`inspect_analysis_view` and ask for a summary, one section or module, or a
stable page. Once you know a seed, use `trace_application_feature`. Or call
`export_evidence_bundle` to write the whole session to a path you choose. The
ledger still holds the full analysis, so don't rerun it just to get the same
oversized reply again. Full CLI JSON output also streams, with no single MCP
frame limit.

A client can also cut off a successful result without any REA transport
error. Treat that preview as incomplete. Use the retained parent ID for
smaller views, or export when you need the whole record. Never parse the
preview as canonical JSON, and never rerun the producer to get it again. For
JavaScript, read the module-view and trace recipes in
[JavaScript applications](references/javascript-applications.md) before you
dig into a large graph: even after a summary analysis, a broad trace in both
directions can pull in unrelated containment relationships.

### Reporting rules

- Separate observations, inferences and unknowns in every conclusion.
- Cite Evidence IDs. Keep limitations and gaps in coverage visible.
- Static analysis never observed anything run; never write as if it did.
- A runtime request runs the declared target and lifecycle only. Don't widen
  the target or the action past those fields.

### Approval

Inside the investigation the user asked for, call the available analysis
tools directly. REA asks for no permission grants and no per-call approval
flags. Your agent client may still ask for approval on its own terms. Stay
inside the declared request scope and whatever access the host really
requires. If the client rejects a call on policy grounds, use the
[recovery guide](references/connection-and-recovery.md).

## Plan broader investigations

When a request covers several features or subsystems, work in stages:

1. **Write the checklist.** List the questions, and for each one the evidence
   its answer needs. Pull the target's identity and constraints from the
   conversation and workspace before asking the user again.
2. **Check what already exists.** Look at the current REA session, the
   artifact's identity, any saved analysis database, bookmarks and earlier
   evidence. Reuse what matches; never open a duplicate session or repeat an
   identical analysis.
3. **Start small.** Begin with the smallest overview or inventory that helps.
   Follow each question from its entry point, through the data and state
   changes that matter, to its result. Group related calls around one
   specific hypothesis, and widen only when the evidence leaves a concrete
   gap.
4. **Read resources and config too.** When packaged resources or
   configuration affect the question, inspect them next to the code. Use
   format-aware inventory and parsers. Filenames, strings or layout alone
   never prove behavior.
5. **Corroborate.** Back each conclusion with the kind of evidence it needs.
   Turn to runtime observation only when static evidence can't answer and the
   host has the runtime and OS access it needs. For JavaScript behavior, run
   probes against the real app through the browser, Electron or process
   capture workflow you have.
6. **Split the work.** Break it into independent questions. If parallel
   workers exist and the questions don't depend on each other, give each
   worker its own scope, point it at the evidence you already have, and ask
   it to return sources, conclusions and open gaps. If not, work through them
   one at a time.
7. **Keep a finding ledger.** For each conclusion, record its Evidence IDs,
   its confidence and evidence type, how far you searched, and what is still
   unknown. Update the shared index or investigation report so a later pass
   can reuse the results.

Before you finish, go back to the checklist and mark each question answered,
partly answered or unresolved, based on its evidence. A negative search with
limits stays a negative search with those limits. Don't call a broad
investigation complete while a required question is still open.

## Read only the guide you need

- [Native and artifacts](references/native-and-artifacts.md): native
  binaries, managed assemblies, archives and extraction.
- [JavaScript applications](references/javascript-applications.md): ASAR
  files, extracted JavaScript, feature tracing and version comparison.
- [Android applications](references/android-applications.md): APK
  declarations, classes, methods and static references.
- [Runtime observation](references/runtime-observation.md): passive browser
  and Electron observation, and reconciling static with runtime evidence.
- [Evidence workflows](references/evidence-workflows.md): paging Evidence,
  comparisons, leftover unknowns and verification.
- [Connection and recovery](references/connection-and-recovery.md): missing
  tools, blocked calls, setup and the CLI path.

## Saving tokens

Send wide reads (every match of an `rg` sweep over an unpacked package, a
long module page, a large inventory) to the `mantar-code-reader` worker and
ask for `path:line` facts and Evidence IDs back, not file dumps. Keep the
checklist, the finding ledger and the conclusions in the main session. Ask
`mantar-code-advisor` at most twice: once on the plan, once on the final
answer. If your tool has no subagents, do those reads yourself in small
pages and keep only the facts.

## Finish the task

Explain what you found in plain language and tie each point to the evidence
that returned it. If the user wants something built from it, switch to normal
coding tools and keep observed behavior separate from your own design
choices. When the investigation is done, close any native session you opened
with `close_binary`.

---

Inspired by the work of morluto (REA, reverse-engineer-anything), MIT. See NOTICES.

mantar.ai, Los Angeles, CA. Optimized workflow and agent skill custom crafted for you by Prompeteer agent.
