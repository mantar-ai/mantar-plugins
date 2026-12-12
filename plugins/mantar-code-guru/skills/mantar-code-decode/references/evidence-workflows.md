# Evidence workflows: paging, comparison and verification

## Reading Evidence

Tools that produce Evidence put the full record straight into MCP
`structuredContent` and into CLI JSON. Read `normalized_result` for the
operation's data. When another tool or your write-up needs a stable handle,
cite the `evidence_id`. Carry authority, limitations, coverage and leftover
unknowns through to your answer.

When a result is partial or paginated, keep going only if the rest of the data
matters to the task. Never fetch a bundle or resource just to reread a result
you already have inline. When the full `inspect_binary_layout` or
`analyze_javascript_application` Evidence is already retained, ask
`inspect_analysis_view` for a summary, one section, symbol or module, or a
stable page, rather than running the producer again.

## Tracking unknowns

Use `record_unknown` for each open question in the user's investigation. Name
the authority or environment that is still needed to settle it, and attach
the IDs of evidence that supports it and evidence that contradicts it. It
writes to the session registry directly.

Change an unknown with `update_unknown`, passing the current revision. If the
revision turns out stale, reread the unknown rather than blindly retrying.
Only observed evidence that qualifies can verify that an unknown is resolved.

## Comparisons

To claim two things are equivalent, or that something is absent, compare
complete page sets that are compatible with each other.

| Tool | What it compares, and what it can't prove |
| --- | --- |
| `compare_artifacts` | Inventory pages, by occurrence path, content, metadata and graph relations. |
| `compare_functions` | Explicit function Evidence only; it does no fuzzy whole-binary matching. |
| `compare_bundles` | Canonical bundle membership and the history of unknowns. |
| `find_changed_behavior` | Builds on comparisons you already have. Its static differences are candidates, never proof of cause. |
| `build_call_path` | Needs explicit function dossiers from one artifact and one provider. If the frontier is incomplete, absence of a path is unknown. |
| `correlate_static_and_runtime` | Uses explicit mappings. A matching pattern is a hypothesis, not causality. |
| `verify_reconstruction` | Checks a finite, typed specification. A pass covers only the comparable claims you declared, never global equivalence. |

## Process captures

Process captures are behavioral evidence you opt into; they are not a
security sandbox. A V3 capture can't be upgraded to V4, so rerun the original
scenario instead. Keep the root process's exit separate from the settling of
its descendants, and insist on a fresh capture when the task depends on it.

---

Part of Mantar Code Guru. mantar.ai, Los Angeles, CA. Optimized workflow and agent skill custom crafted for you by Prompeteer agent. See NOTICES for credits.
