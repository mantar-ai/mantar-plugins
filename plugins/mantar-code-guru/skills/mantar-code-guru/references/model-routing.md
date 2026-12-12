# Model routing

Mantar Code Guru pins no model ids. Model lineups change every week, so the
lead agent picks models from what the current tool offers, each time it
starts a helper. Use this prompt as written.

## The assignment prompt

> Before you start a helper, choose its model from the models this tool lets
> you use right now.
>
> - **Worker** (`mantar-code-reader`): the fastest, cheapest model on offer
>   that can read code and follow instructions. Workers search, read and
>   return `path:line` facts. They never decide.
> - **Advisor** (`mantar-code-advisor`): the most capable reasoning model on
>   offer, at its highest effort setting. The advisor reviews the plan and the
>   final answer. Call it at most twice per task.
> - **You** (the lead): stay on the session's model. You plan, decide, write
>   and run the checks.
>
> If you can't name a model when starting a helper, or the one you chose
> isn't available, let the helper inherit the session's model and carry on.
> Say once in your coverage line which models did the work.

## How each tool takes the choice

Checked against each vendor's docs on 12 Dec 2026. The tools change; the
prompt above does not depend on these details.

| Tool | Where the choice goes | If you can't choose |
| --- | --- | --- |
| Claude Code | The Agent tool's `model` parameter (alias such as `haiku` or `opus`). The helper files carry `model: haiku` and `model: opus`, aliases that always mean the newest model in each family. ([docs](https://code.claude.com/docs/en/sub-agents)) | `availableModels` falls back within the family, then to the session model |
| Codex | The value set when the helper is spawned; `model_reasoning_effort` `low` for workers, `high` for the advisor. ([docs](https://learn.chatgpt.com/docs/agent-configuration/subagents)) | Inherits the `[agents]` default, then the parent |
| Cursor | The parent names a model when it launches a subagent; helper files say `model: inherit`. ([docs](https://cursor.com/docs/subagents)) | Cursor picks a compatible model |
| Gemini CLI | No spawn-time choice; helper files say `model: inherit`. ([docs](https://geminicli.com/docs/core/subagents/)) | Session model |
| GitHub Copilot | No spawn-time choice; helper files leave `model` unset. CLI users may add a `models` priority list in their own settings. ([docs](https://docs.github.com/en/copilot/reference/copilot-cli-reference/cli-command-reference)) | Session model |

Where a tool can't take a per-helper choice, the token savings still come
from how the skills work: summaries before files, only the cited line ranges,
findings written to a file instead of pasted, and the advisor called at most
twice.

---

Part of Mantar Code Guru. mantar.ai, Los Angeles, CA. Optimized workflow and agent skill custom crafted for you by Prompeteer agent. See NOTICES for credits.
