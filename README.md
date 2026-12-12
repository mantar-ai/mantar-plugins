# Mantar plugins

Agent plugins from [mantar.ai](https://mantar.ai), built with Prompeteer™.

| Plugin | What it does |
| --- | --- |
| [Mantar Code Guru](plugins/mantar-code-guru/README.md) | Understands any codebase and proves it: chat, explore, ask, ground, trace, diagram, explain, video, decode, debug, TDD and verify, with checked `path:line` citations |

## Install in Claude Code

```bash
claude plugin marketplace add mantar-ai/mantar-plugins#stable
```

```bash
claude plugin install mantar-code-guru@mantar-plugins
```

For Codex, GitHub Copilot, Cursor and Gemini CLI, use the install prompt
from mantar.ai. It sets everything up for the tools you use.

## Releases

Each release is a tag named `mantar-code-guru--vX.Y.Z`, and the `stable`
branch moves to it. Claude Code users follow `stable`; other tools install
tagged releases only. Neither ever gets an unreleased commit.

---

mantar.ai, Los Angeles, CA. Optimized workflow and agent skill custom crafted for you by Prompeteer agent.
