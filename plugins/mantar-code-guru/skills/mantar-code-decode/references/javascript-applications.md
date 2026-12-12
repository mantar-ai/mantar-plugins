# JavaScript and Electron applications

## First pass

Run `analyze_javascript_application` straight on the ASAR or extracted tree
the operator supplied. If the size is large or unknown and the connected
schema offers `detail`, ask for `detail: "summary"`. You get back an
`inspect_analysis_view` Evidence record with its own distinct ID, plus a
`normalized_result.parent_evidence_id` that points at the full retained
application analysis. Source-map contents count as part of that static
analysis. Read the findings, coverage, limitations and unknowns, then chase
one specific open question. A server too old to offer `detail` sends the
whole application Evidence inline when it fits.

## Resource limits

If the schema offers `max_heap_mb` and `analysis_timeout_ms`, they set the
isolated source analyzer's old-space heap and its deadline per source. The
defaults are 1024 MiB and 300000 ms. Neither one changes the heap of the MCP
process itself.

- An analysis that hits a limit keeps every static fact it finished and
  reports partial semantic coverage, naming the exact scopes left unknown.
  Hitting a limit does not mean the source is malformed. Read those limits
  before you retry the source.
- If expanded relationships need more memory than the parent has, open that
  file's modules item view and read the retained `static_analysis` and
  `semantic_module_analysis`. Those module facts survive even when the graph
  links are unknown.
- Cumulative result exhaustion can halt the analysis before it reaches every
  file. The inventory and the remaining unknown scopes tell that case apart
  from a finished analysis.
- If a timeout or cancellation hits after source analysis has started, the
  partial Evidence stays in the same session. Pass the returned
  `error.details.partial_observation` reference straight to
  `inspect_analysis_view`. If the SDK cancelled locally, look up its recorded
  ID in the Evidence bundle first, then inspect the partial analysis.

## Read one module without rerunning analysis

Pass the parent ID that was actually returned, on the same connection, as
`source.evidence_id`. The IDs below are placeholders; swap in the values the
server gave you. If you don't yet know the module's node ID, page through the
identities first. A page holds only node IDs, paths and roles. Pick a page
size that suits the question and follow `coverage.next_offset` when you need
the next page.

```json
{
  "source": { "kind": "retained-evidence", "evidence_id": "ev_PARENT_ID_FROM_RESULT" },
  "view": { "kind": "page", "collection": "modules", "offset": 0, "limit": 16 }
}
```

Then choose the page entry by its exact `node_id` and its recorded role:

```json
{
  "source": { "kind": "retained-evidence", "evidence_id": "ev_PARENT_ID_FROM_RESULT" },
  "view": {
    "kind": "item",
    "collection": "modules",
    "selector": { "node_id": "jag_node_NODE_ID_FROM_PAGE" }
  }
}
```

Module pages mix asset, bundled and source module roles, so a single path can
match several entries. Use `selector.path` only once you know the path is
unique. The returned node ID settles uniqueness for you, with no need to load
the complete inventory. If the selection is ambiguous, take the matching node
ID from the page or from the candidates in the error. Keep following
`next_offset` while the next page matters.

An item shows that module node's recorded observations, identity, hashes,
exports and source ranges. It leaves out child syntax observations, related
edges and the original source file. A fact missing from one item does not
show the fact is missing from the whole application.

## Trace only the question that's left

Run `trace_application_feature` against the parent application Evidence with
one literal seed: a node ID, route, string, API, IPC channel, module or native
export. Choose `incoming` for relationships that lead into the seed,
`outgoing` for ones that leave it, and `both` only when the question needs
both directions.

Tracing walks containment relationships too, so even a narrow seed can fan
out to many nodes, and a two-way trace can wander into sibling modules that
have nothing to do with the feature. If a module item or page already answers
the question, prefer it. Never treat every node a trace reached as part of
the feature.

Reuse the retained parent Evidence when the server advertises retained
references; otherwise pass the full Evidence inline. Add Hopper or Ghidra
Evidence only when its artifact digest is an exact match.

## Recover from an oversized display

A reply too big to send comes back as `resource_constraint` with
`details.resource: "transport"`. Take
`details.reported_limits.evidence_reference` and pass it to
`inspect_analysis_view` for a summary, one module, or a stable page of module
identities. `export_evidence_bundle` writes the full canonical session to a
file the caller picks. Both routes keep the original Evidence and coverage.
Be aware that a broad follow-up can blow past the framing limit as well.

A client can also cut off a successful result inside its text wrapper without
any `resource_constraint`. Treat a truncation notice or broken JSON as a
display limit, and never claim you examined the full record. Reuse the parent
ID you know for smaller views, or export the full Evidence to a file you pick
while the session is still open. If the preview dropped the parent ID, find it
in the earlier analysis summary or in explicit ledger entries. Never make up
an ID, and never rerun analysis only to reproduce the same display.

## Electron surfaces are static observations

BrowserWindow preferences, preload and contextBridge surfaces, IPC
registrations, utility processes and native binding requests are all syntax
observed statically. A pairing between IPC sender and handler can be inferred
only from a unique, exact, literal channel match; dynamic or ambiguous
channels stay unresolved. A `.node` member that the code requests is not a
verified native export. Static analysis never lets you claim runtime
reachability, registration, defaults or policy enforcement.

## Compare versions

Analyze each version once, then call `compare_application_versions`. Trust a
match only when it rests on a digest, a source map, a structural fingerprint
or a non-module semantic match. Module ordinals and minified names don't carry
identity from one build to the next. Call something added or removed only
when coverage of the other side is complete; otherwise call it unknown.

### Compare one export's return shape

When the question is how the object returned by one exact exported callable
changed, analyze each version once, then call
`compare_javascript_export_shapes` with explicit module paths and export
names. Feed it the IDs returned by both analysis calls on the same
connection, or both full inline Evidence records.

- Accept a pairing of variants only through the tool's unique, exact, literal
  discriminant.
- Before you read `unknown` as "this name was never seen", check
  `property_inventories` and each change's `presence`. The inventories list
  property names that were observed even when their values stay unknown, and
  give a `source_range` for every variant, paired or not.
- Array holes and slots invalidated by mutation don't count as observed
  properties.
- When parent coverage is complete, presence-only `added` and `removed` are
  reported regardless of unresolved values.
- Cite the comparison Evidence and report changes as JSON Pointer paths.
  Dynamic values, ambiguous variants and incomplete parent-property coverage
  stay unknown.

This comparison is static inference, not runtime behavior. When you need
runtime semantics, run behavioral probes against the versions in question and
capture them through the browser, Electron or process workflow you have.

## Reusing application Evidence

Where the server advertises it, the application trace and compare tools take
either full inline Evidence or a retained reference for their application
input (`application`, or `left` and `right`):

```json
{"kind":"retained-evidence","evidence_id":"ev_<64 lowercase hex characters>"}
```

That line is a template; replace it with the real returned ID.
`inspect_analysis_view` takes the same retained-reference form in `source`,
or portable inline Evidence, to show a summary, a module page, or one module
with its recorded observations.

- Servers older than 4.1.0 accept only full inline Evidence.
- Use exactly the ID the producer returned, on the same MCP connection.
- Resolving a reference neither runs analysis nor selects a provider, and the
  findings stay inline.
- Native observation arrays still need full Evidence.
- `close_binary` wipes retained references. Export a bundle before closing,
  or pass portable inline Evidence on a new connection.
- An error for a missing reference names the ID and says how to recover.

---

Part of Mantar Code Guru. mantar.ai, Los Angeles, CA. Optimized workflow and agent skill custom crafted for you by Prompeteer agent. See NOTICES for credits.
