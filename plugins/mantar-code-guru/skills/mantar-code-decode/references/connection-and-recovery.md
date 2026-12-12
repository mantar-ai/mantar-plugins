# Connection and recovery

Open this guide only after you have seen a real connection, command, approval
or provider blocker. Keep the user's target and question in mind. Say what
stopped the operation and what the next useful step is, and once it's fixed,
pick the investigation back up.

The commands below assume an installed `rea`. Without one, and when the user
has authorized fetching REA, use `npx -y rea-agents@latest` in its place, as
the main skill says. Go by the connected server's schemas and the installed
CLI's `--help`; don't assume the repository's main branch and an older
release take the same arguments.

If REA can't be connected at all, use the plain-file fallback from the main
skill (`npm pack` into a new empty directory, then `rg` and Read), and say in
the coverage line that REA was not used.

## Match the fix to what you saw

| What you see | What it means and what to do |
| --- | --- |
| No REA tools in this session | Check registration with `rea doctor --client codex --json`. Installing the skill alone never registers MCP. |
| Registration missing, malformed or stale | Draft a scoped setup plan, and apply only the changes the user authorized, with backups. |
| Registration is aligned, but no tools are connected | Restart or reconnect the client. The doctor checks registration only; it can't prove this agent is connected. If reconnecting fails, read the client's launch error. |
| `MCP tool call requires approval, but approval policy is never` | Codex turned the call down before REA ever ran. Installing an engine or rerunning setup won't change a client policy decision. See the approval section below. |
| REA returns `provider_unavailable`, or a tool entry says unavailable | Read that operation's provider diagnostics or `binary_session.result.tool_availability`. Fix only the prerequisite this task needs. A full tool catalog doesn't mean every operation works. |
| `rea` missing in a child shell, or Node is the wrong version | Look at the real shell PATH and the launcher and runtime. A prefix install may not be on a login shell's PATH; that alone doesn't mean the MCP registration is broken. |

If the client can't start its shell or sandbox helper, or can't read the
installed skill, read its launch diagnostic. For example, Codex can reject
helper aliases when CODEX_HOME sits under `/tmp`; use an authorized profile
outside the OS temp directory. REA setup can't fix the client's executor.
Keep the sandbox on; never quietly turn it off to get an analysis command
through.

## Do partial work honestly

Static JavaScript and ordinary ZIP inventory need neither Hopper nor Ghidra.
HAR inspection runs offline, with no live browser. Native decompilation,
Android analysis and firmware extraction each need prerequisites the user
brings. Use whatever supported inventory or static evidence answers part of
the question, and name the evidence you couldn't get as a separate item.
Never swap in a different target. Label anything from ordinary shell tools as
a shell observation; only real REA output counts as REA Evidence.

## Repair registration

For Codex:

```bash
rea doctor --client codex --json
rea setup --client codex --dry-run --json
```

Use the ID of the client you are actually in: `claude_code`,
`claude_desktop`, `codex`, `cursor`, `gemini_cli`, `windsurf`, `devin`,
`opencode`, `antigravity`, `copilot_cli`, `commandcode`, `qwen_code`,
`vscode`, `grok_build`, `omp`, `pi`, `hermes` or `grok_bot`. If you don't
know which, read `doctor --json` before you choose a scope. `grok_bot`
registers through a step in chat, not a local `mcp.json`. For a client not on
the list, register it by hand over stdio with a pinned version, or use the
CLI.

Show the plan's exact paths, backups, changes and bundled-skill replacement.
If that concrete scope isn't already authorized, get approval for the writes,
then apply the same scope:

```bash
rea setup --client codex --yes
```

Add `--install-hopper` only when Hopper is separately needed and the user has
explicitly approved it. Never install or upgrade unrelated prerequisites.
Then restart or reconnect, check that the tools really show up, and go back
to the original task. If they still don't appear, read the launch failure
instead of running setup again in a loop.

## Codex approval is separate from REA readiness

REA tools have no permission-grant handshake. Codex may still ask for
approval when an operation creates resources it owns, starts a helper, or has
cleanup effects. Neither an advertised tool nor a clean doctor result
overrides that client policy. `workspace-write` on its own doesn't clear an
MCP approval rejection, and `approval_policy = "never"` doesn't mean every MCP
tool is preapproved.

- If interactive approval is available, use the client's approval flow for
  the operation the user asked for.
- In an unattended run, carry on through an authorized CLI workflow if the
  environment allows it; otherwise report the blocked operation and the
  approval it needs.
- Never retry the same rejected call, quietly widen approvals, or relabel MCP
  effects as read-only.

An operator who explicitly wants to preapprove named operations in a
throwaway Codex profile can use per-tool settings in current Codex. For
example, opening and closing an analysis session can be approved separately:

```toml
[mcp_servers.rea.tools.open_binary]
approval_mode = "approve"

[mcp_servers.rea.tools.close_binary]
approval_mode = "approve"
```

Use the real server ID, and list only the operations whose effects were
approved. This example approves no inspection, extraction or runtime
execution. Show the config edit you propose, and keep unrelated entries and
backups before you write it. Managed policy can limit client settings; check
the installed client's
[configuration reference](https://learn.chatgpt.com/docs/config-file/config-reference)
for what it supports. This is an optional recovery step, not something every
REA task needs.

## Continue through an installed CLI

Check the command environment only when the launcher fails:

```bash
command -v rea
command -v node
node --version
rea --version
```

If a child shell loses a prefix install, call the public launcher at its
known install path with a supported Node that is already on PATH. Stay away
from internal `dist/cli.js` entry points and from changing the global
toolchain. MCP can have a working launcher of its own even when a shell can't
find `rea`.

For a JavaScript tree or ASAR the user supplied, pick output files inside the
authorized workspace and save the full Evidence before reading any view:

```bash
rea analyze-javascript-application /absolute/path/to/app --json > app-evidence.json
jq -c '{source: {kind: "inline", evidence: .}, view: {kind: "summary"}}' app-evidence.json > app-view.json
rea inspect-analysis-view app-view.json
```

- These commands neither register MCP nor install an analysis engine.
- CLI JavaScript JSON is complete and can be huge. Redirect it to a file
  rather than reading it into context.
- If `jq` isn't there, use a JSON processor you already have; don't install
  one just for this.
- To read a module page or item, reuse the same inline source with the
  recipes in [JavaScript applications](javascript-applications.md).
- Keep graph coverage, limitations and unknowns in what you report.
- Native CLI analysis still needs its selected engine, and every CLI
  operation runs with the host's own execution permissions.

---

Part of Mantar Code Guru. mantar.ai, Los Angeles, CA. Optimized workflow and agent skill custom crafted for you by Prompeteer agent. See NOTICES for credits.
