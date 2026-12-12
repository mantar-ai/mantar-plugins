# Native, managed and packaged artifacts

## Recorded Linux crashes

Pass an explicit Linux x86-64 ELF core path to `inspect_recorded_crash` to
read historical thread registers, signals, raw notes and the original file
ranges. It works apart from whatever disassembler target is active.

- Register values bound to the source, and note bytes, are observations.
- Missing notes, which thread got the signal, and the identity of the current
  executable or libraries all stay unknown.
- PIDs in the core are historical metadata. They never authorize attaching to
  or controlling a live process.

The optional `include_debugger_context` facet adds mapping candidates by
running GDB or pwndbg, supplied by the caller, in an owned session that loads
only the core. A display name doesn't prove which file is there today, and
when zero flags are reported the permissions stay unknown. If you ask for
this context and it isn't available, the call fails with setup guidance. The
[recorded crashes guide](https://github.com/morluto/rea/blob/main/docs/recorded-crashes.md)
has the exact upstream profiles, bounds and verification coverage.

## Offline ELF layout

Pass an explicit local ELF path to `inspect_binary_layout` to get file-backed
sections, symbols, relocations, linkage names and static mitigation
inferences, all without opening a disassembler target. Once that full record
is retained, ask `inspect_analysis_view` for a summary, the mitigations or
linkage facet, one section or symbol, or a stable page. Never run the decoder
again just to read one object.

## Native targets

After `open_binary`, go straight to focused search, procedure or function
tools. Call `binary_overview` when target metadata or inventory context helps
answer the question. Favor literal search, names, decompilation, callers,
callees and cross-references. Addresses and recovered pseudocode are what the
analysis observed; they are not the original source. When a provider is
unavailable or metadata is unsupported, the fact is unknown, not false.

### Reading a function dossier

Once `analyze_function` has finished, read chosen facts without reanalysis by
calling `inspect_analysis_view` with the exact retained Evidence ID and:

```json
{ "view": { "kind": "native", "facet": "value_flow_operations", "offset": 0, "limit": 32 } }
```

The native facets cover the procedure, pseudocode, assembly, basic blocks,
comments, callers and callees, references, unresolved calls, referenced
strings and names, the native API record, and value-flow summaries.
Pseudocode offsets and limits are counted in UTF-16 code units; continue from
the `next_offset` the result gives you. Provider limits and unavailable facts
stay spelled out, and the full parent Evidence remains retained.

### Watching real calls on a Mach-O

To learn which functions or Objective-C methods a Mach-O really calls in one
run, use `observe_native_calls` with explicit breakpoints and a bounded
`duration_ms` and `max_events`. It starts a fresh process under LLDB, so the
target actually runs and may write files or reach the network. A target
built with the hardened runtime needs the `get-task-allow` entitlement.

### Session and tool availability

Call `binary_session` with no arguments to see the open target, the selected
provider and their alignment. Its default `result.tool_availability` lists
every tool with the reason it is or isn't available and how to fix it. Pick
tools by their entry there; `tools/list` keeps the full catalog even as the
target or provider changes.

## DOS MZ with Ghidra

For a DOS MZ target that Ghidra admitted, run `inspect_native_load_image` to
check the measured loaded bytes, file mappings, relocations and entry point
against the immutable snapshot. Keep any `mismatch` or `unsupported` result
visible. A verified import covers the static image it reports, not how the
program behaves on a real DOS or PC-98 machine.

- `read_bytes` reads initialized analysis memory.
- `address_to_file_offset` ties one observed address back to the original
  file bytes. Loader fixups can rewrite a word, so a matching source offset
  doesn't mean the bytes are equal.
- A complete function body range has an inclusive end and can contain gaps.
  The enclosing span is not all code; don't treat it as code.
- For a packed target, keep the identity of the original and of each artifact
  derived from it. Decompiling the unpacking stub does not give you the
  unpacked program.

### Objective-C dispatch metadata

Keep class implementation methods apart from protocol requirements. Class
methods report null requirement flags, while decoded protocol declarations
keep their required and optional facts. Property attributes stay as raw
name and value tokens; read the property's `atomicity` field for the decoded
`N` marker or for the default atomic behavior. A null class or meta flag,
ivar count, atomicity or read-only value means the selected provider didn't
establish that fact. A symbol name by itself doesn't prove a class is a root
class or has no ivars.

### Headerless DOS COM

Open a headerless DOS COM file explicitly with `format: "dos-com"` (on the
CLI, `--target-format dos-com`). Check the load image before you trust any
function analysis: the entry is `0x10100` at file offset zero, with a
real-mode segment context imposed on it. The PSP, stack and device state are
not modeled. See the
[DOS guide](https://github.com/morluto/rea/blob/main/docs/ghidra-dos.md).

### Annotating functions in Ghidra

Call `annotate_native_function` for one function's name, its entry comments,
or both, with at least one explicit change. Check the annotation readback and
the refreshed dossier it returns inline.

- Changes are atomic and last only for the session. An empty comment clears
  one; a field you leave out stays as it was.
- Later MCP calls see your edits until the session closes. The CLI
  `annotate-native-function` returns the updated analysis and then discards
  the session.
- The original executable bytes never change, but edits invalidate immutable
  snapshots.
- Windows P0 does not allow database changes.
- If you only need names, `set_address_name` and `set_addresses_names` also
  work with Ghidra. They name function entries or data addresses as primary
  labels and return a compact success boolean per address instead of a
  dossier.

## Managed PE/CLI

Begin with `inspect_managed_artifact`. REA's canonical managed inspection
never runs the assembly, so never say it loaded, reflected over, executed or
resolved it. Keep the boundaries between managed and native code, and any
reconstruction facts that weren't available, in plain view. A reconstruction
oracle the user brings is separate from the canonical parser and must never
quietly become a setup requirement.

### .NET NativeAOT

A NativeAOT binary holds native machine code, so a normal CIL decompiler
can't get the original method bodies back. When managed metadata and CIL are
missing, file the target under native analysis; don't claim you recovered
source. Open the native image with the deep provider you chose and inspect
functions, strings, calls and references. Call the decompiler's output
pseudocode and inference.

- NativeAOT images can be PE/COFF, ELF or Mach-O, either executables or
  shared libraries. Identify them from file bytes and loader metadata, never
  from the file suffix.
- For a packaged app, take inventory or extract with REA's artifact tools and
  keep the exact identity of the image inside.
- PDB, ELF debug or dSYM sidecars add evidence only when the provider accepts
  them and they match.

For deeper type recovery there is the optional third-party
[Ghidra NativeAOT analyzer](https://github.com/Washi1337/ghidra-nativeaot).
It rebuilds ReadyToRun metadata and can recover method tables, type
relationships, frozen objects and strings. It is a Ghidra extension with its
own install and an interactive workflow, and it is not part of REA's managed
parser or its headless Ghidra bridge today. Treat what it annotates as
analysis evidence, keep the binary's identity, and never present the types it
recovers as original source. Depending on the binary and the analyzer
version, finding the ReadyToRun header may take a symbol or an analyst
pointing it out.

## Packages and extraction

Run `inspect_artifact` on app bundles, archives, ZIP, APK, IPA, MSIX, AppX,
ASAR or DMG inputs when the artifact graph and findings help answer the
question. It returns the whole artifact graph inline; cite the graph's
manifest IDs whenever you rely on them.

### Apple bundles

For an IPA, or a macOS `.app`, ZIP or DMG, hand the inventory Evidence to
`project_apple_application_graph`. Going by path convention, it reports the
application roots and nested bundles: app extensions, XPC services,
frameworks, login items, system and driver extensions, and plug-ins. It also
lists privileged helpers, launchd plists, symlinks, and for each bundle its
`info_plist_path` and executable candidates. These roles come from path
conventions, not from parsing plists, so read the listed plists with
`inspect_plist`.

After `open_binary` on a `.app` or Mach-O, run `trace_dylib_resolution` to see
which file each `@rpath`, `@loader_path` and `@executable_path` load resolves
to, for every executable in the bundle. It also lists missing or weak loads,
and earlier `@rpath` candidates that don't exist. On a large bundle, narrow
it with `roots` or `architecture`. System paths stay undetermined, because
the dyld shared cache supplies them.

### Extracting files

Call `extract_artifact` when you need the files on disk. It takes no
arguments and writes every regular file into a fresh temporary directory that
REA picks. Symlinks and encrypted entries are inventory facts and can't be
extracted. The result tells you the directory; the caller can't choose where
it goes. It needs no separate permission grant.

On supported macOS hosts, native DMG traversal mounts the image read-only by
itself, in an owned temporary mount directory that it cleans up. It needs no
approval flag. An unsupported host or a failed mount stays an explicit
limitation; if you only have the root identity, don't claim to know the
contents. Extraction from a DMG is a separate step that writes to the
filesystem.

## Offline PE resource inventory

For PE32 or PE32+ resources on any host, without opening a native target,
call `inspect_pe_resources` with an absolute `path`, or run
`rea inspect-pe-resources ./selected.exe --json`. Keep what the Evidence
returns:

- type, name and language IDs, and UTF-16 names;
- the original directory, data and payload ranges;
- code pages, payload hashes and static icon-group references.

Icon resolution within the same language is explicit, and missing references
or size mismatches stay visible. Every other payload is opaque: the tool
decodes no images and does not simulate how Windows loads resources. The
[offline binary diagnostics guide](https://github.com/morluto/rea/blob/main/docs/binary-diagnostics.md)
lists the budgets and the supported tree profile.

---

Part of Mantar Code Guru. mantar.ai, Los Angeles, CA. Optimized workflow and agent skill custom crafted for you by Prompeteer agent. See NOTICES for credits.
