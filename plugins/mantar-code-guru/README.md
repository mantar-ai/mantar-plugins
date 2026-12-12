# Mantar Code Guru

From [mantar.ai](https://mantar.ai), built with Prompeteer™.

Mantar Code Guru reads your codebase the way a senior engineer does and
proves every answer. Ask how something works, who calls it, what breaks if
you change it, or why a test fails. You get a direct answer with `path:line`
citations, and a checker confirms each one against the code before you see
it.

It works in Claude Code, Codex, GitHub Copilot, Cursor, Gemini CLI and any
tool that reads Agent Skills.

## What you can ask

| You say | What happens |
| --- | --- |
| "Onboard me to this repo" | A map: entry points, main modules, where data lives, one request end to end, where to add code, risks |
| "How does checkout apply discounts?" | A short answer, then the cited lines that prove it |
| "Who calls `chargeCard`? Is `legacyExport` still used?" | Every caller, including string-keyed and dynamic ones, and where it searched |
| "I'm about to rename `UserStore`. What breaks?" | The blast radius, the tests to write first and the contracts to keep |
| "Trace a POST to /orders from the route to the database" | Each hop cited, with branches and gaps named |
| "Draw the sequence diagram for login" | A verified diagram, each box pinned to a line |
| "Make a 1-minute video overview of the payment flow" | A narrated explainer, with every code claim checked first |
| "Explain the cache invalidation to a new hire" | Plain words first, then a diagram or interactive page if needed |
| "This test is flaky", "the build broke" | Root cause first, then a failing test, then the fix |
| "What's in `theme.css`? Which env vars turn on billing?" | Chat mode covers design files, config, tests, data, logs and runtime too |
| "Does this npm package phone home?" | Decodes the shipped files and checks the claims against them |
| "/reflect" | Reviews the session and saves the lessons you approve for next time |

You don't need to name a skill. Ask in plain words and the right one runs.

## How it works

- **One lead, cheap readers, one advisor.** The lead plans and writes the
  answer on your session's model. Wide searches go to a fast, low-cost reader
  model. A frontier advisor reviews the plan and the final answer, at most
  twice per task. Which models are used is decided by your tool at run time,
  so nothing goes stale when vendors ship new models.
- **Evidence, not summaries.** Answers cite lines it opened, mark inferences
  as inferred, and end with a line on what it did not check. In Claude Code,
  a final check reruns the citation checker on every answer and sends back
  any answer with a broken citation before you see it.
- **Your repo stays clean.** It writes nothing into your project unless you
  ask. Indexes, notes and outputs live in `~/.mantar-code/`.
- **It learns with you.** Your goals, output style and definition of done
  come from the install interview. Lessons you approve with `/reflect` load
  at the start of each session. During long tasks it keeps a small working
  notes file that trims itself.
- **Private by default.** Engine telemetry and update checks are off.

## Install

**Claude Code**

```bash
claude plugin marketplace add mantar-ai/mantar-plugins#stable
```

```bash
claude plugin install mantar-code-guru@mantar-plugins
```

Then run `~/.mantar-code/bin/mantar-code-setup` once to download the code
engines (about 320 MB, one time).

**Codex, Copilot, Cursor, Gemini CLI and others:** paste the install prompt
from mantar.ai into your tool. It interviews you, installs the skills where
your tool looks for them, sets up the agents, and gives you a short
tutorial.

Requirements: Node.js 18+, git, macOS or Linux (Windows through WSL).
Narrated video also needs Python 3 and ffmpeg; its engines set themselves up
the first time you make one.

## Updates

New versions are tagged releases of
[mantar-ai/mantar-plugins](https://github.com/mantar-ai/mantar-plugins).

- Claude Code: turn on auto-update for the `mantar-plugins` marketplace in
  `/plugin`, or run `claude plugin update mantar-code-guru@mantar-plugins`.
- Other tools: `~/.mantar-code/bin/mantar-code-update`. If you chose
  "notify" or "auto" at install, it checks once a week.

## Tools it installs

All in `~/.mantar-code/bin/`: `cite` (citation checker), `cg` and
`cg-index` (CodeGraph index), `archify` (diagrams), `find-polluter` (finds
the test that leaves state behind), `mantar-code-notes`, `mantar-code-setup`,
`mantar-code-update` and `mantar-code-export`.

## Remove

```bash
claude plugin uninstall mantar-code-guru@mantar-plugins
```

```bash
rm -rf ~/.mantar-code
```

In other tools, also delete the `mantar-*` folders from `~/.agents/skills`
and the `mantar-code-*` agent files you installed.

## Credits

Our own skills, inspired by the work of Jesse Vincent (superpowers),
morluto (REA), undefined-ui (explain-skill, after Andrej Karpathy's output
ladder), Peter Yang (video-explainer), tt-a1i (Archify) and Colby Mchenry
(CodeGraph). All MIT. See [NOTICES](NOTICES.md).

---

mantar.ai, Los Angeles, CA. Optimized workflow and agent skill custom crafted for you by Prompeteer agent.
