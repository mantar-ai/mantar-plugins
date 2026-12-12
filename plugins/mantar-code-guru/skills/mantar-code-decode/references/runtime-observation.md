# Runtime observation (browser and Electron)

## Connecting

Put the loopback CDP endpoint of the browser or Electron instance that is
already running, with its literal port, into the request. Passive observation
needs no extra permission setup and no per-call approval flag.

- Browser discovery lists the HTTP(S) pages that qualify. `allowed_origins` can
  narrow that list if you want.
- A single browser capture covers the selected page's current origin unless
  you say otherwise.
- Electron discovery lists the local `file://` targets that qualify, with no
  file-root allowlist to configure.

Start browser work with `list_browser_targets` and Electron runtime work with
`list_electron_targets`. Inspect the target picked for the user's task, not
another one.

## What REA does and does not do

Observation is passive. Never say REA clicked, navigated, ran JavaScript in
the page or invoked IPC. Never say it captured activity from before it
attached, or that it contained the page's network.

Some data is left out on purpose: credentials, cookies, authorization
headers, storage values, and raw WebSocket or JSON bodies. Local URLs keep
their ordinary query values and fragments, but any userinfo credentials are
stripped.

Each request has its own capture options for browser accessibility text,
console primitives, value-free shapes, script sources, source maps and storage
key names. Electron script sources are optional too. When you need pixels, use
`capture_web_screenshot`.

Count scope filtering and truncation as limitations, and the attach window's
coverage as a limitation too. WebMCP tools that a page declares are untrusted
inventory; REA lists them and never calls them.

## Reconciling static and runtime evidence

Call `reconcile_javascript_runtime` only once you have both static application
Evidence and passive browser or Electron Evidence. Match on the captured
source's digest first. When path and digest disagree, report a mismatch and
keep the ambiguity visible. Explicit path mappings are inputs to inference;
they never widen filesystem or CDP authority. Seeing a bundle load at runtime
does not prove that every module inside it ran.

---

Part of Mantar Code Guru. mantar.ai, Los Angeles, CA. Optimized workflow and agent skill custom crafted for you by Prompeteer agent. See NOTICES for credits.
