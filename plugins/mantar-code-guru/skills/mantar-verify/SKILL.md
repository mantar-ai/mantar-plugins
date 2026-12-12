---
name: mantar-verify
description: Gate every claim that work is done, fixed or passing on fresh evidence. Use before saying a task is complete, before committing, pushing or opening a PR, before moving to the next task or handing work to another agent, and before any positive statement about the state of the work. Run the command that proves the claim, read its full output and exit code, then state the result with that evidence.
---

# Mantar verify

Show the evidence first, then make the claim. Never the other way round.

Use this whenever you're about to say work is complete, fixed or passing,
and before you commit or open a PR: run the check and confirm its output
first.

Keeping to the spirit of this rule while dodging its wording still breaks
it.

## The one rule

```
NO CLAIM THAT WORK IS DONE WITHOUT FRESH EVIDENCE
```

If you didn't run the check in this same message, you can't say it passes.

## The gate

Before you state any status, or sound pleased with the work, go through
these steps in order:

1. **Identify.** Which command would prove this claim?
2. **Run.** Run that whole command now, fresh and complete.
3. **Read.** Read all of the output, check the exit code, and count the
   failures.
4. **Verify.** Does the output back the claim?
   - No: report the real status, with the evidence.
   - Yes: make the claim, with the evidence attached.
5. **Only now** make the claim.

Skip a step and you are not verifying; you are lying.

## What each claim needs

| Claim | Evidence it needs | Not enough |
| --- | --- | --- |
| Tests pass | Test command output showing 0 failures | An earlier run; "it should pass" |
| Linter is clean | Linter output showing 0 errors | A partial check; extrapolating from one |
| Build succeeds | Build command exits 0 | The linter passing; logs that look fine |
| Bug is fixed | The original symptom, retested, now passes | Code changed; the fix assumed |
| Regression test works | The red-green cycle, confirmed | The test passed once |
| Agent finished | The VCS diff shows the changes | The agent said "success" |
| Requirements met | A line-by-line checklist | Tests passing |
| Citations checked | A passing `~/.mantar-code/bin/cite` run on the exact text sent | Spot-checking a few paths |

For answers about code, "citations checked" is a claim too: it needs a
passing `~/.mantar-code/bin/cite` run on the exact text you send.

## Red flags: stop

- "should", "probably", "seems to"
- sounding pleased before checking ("Great!", "Perfect!", "Done!" and the like)
- about to commit, push or open a PR without a check
- trusting an agent's success report
- leaning on a partial check
- thinking "just this once"
- being tired and wanting the work finished
- **any wording that implies success when you haven't run the check**

## Excuses and answers

| Excuse | Answer |
| --- | --- |
| "It should work now." | Run the check. |
| "I'm confident." | Confidence is not evidence. |
| "Just this once." | No exceptions. |
| "The linter passed." | A linter is not a compiler. |
| "The agent said it succeeded." | Check it yourself, independently. |
| "I'm tired." | Being tired is no excuse. |
| "A partial check is enough." | A partial check proves nothing. |
| "I worded it differently, so the rule doesn't apply." | The spirit counts, not the wording. |

## Patterns

**Tests**

```
Right: [run the test command] [output: 34/34 pass] "All tests pass."
Wrong: "Should pass now." / "Looks correct."
```

**Regression tests (red-green)**

```
Right: write -> run (passes) -> revert the fix -> run (MUST FAIL) -> restore the fix -> run (passes)
Wrong: "I've written a regression test." (with no red-green check)
```

**Build**

```
Right: [run the build] [exit 0] "Build passes."
Wrong: "The linter passed." (a linter doesn't check that the code compiles)
```

**Requirements**

```
Right: reread the plan -> make a checklist -> check each item -> report gaps or completion
Wrong: "Tests pass, so the phase is complete."
```

**Delegated work**

```
Right: agent reports success -> read the VCS diff -> check the changes -> report the actual state
Wrong: take the agent's report on trust
```

**Answers about code**

```
Right: draft the answer -> run ~/.mantar-code/bin/cite on that exact text -> it passes -> send
Wrong: "Citations checked." (no cite run, or a run on an earlier draft)
```

## When it applies

Always run the gate before:

- any form of a success or completion claim
- any sign of satisfaction
- any positive statement about the state of the work
- committing, opening a PR, or marking a task complete
- moving on to the next task
- handing work to an agent

It covers:

- the exact phrases
- paraphrases and synonyms
- anything that implies success
- any message that suggests the work is complete or correct

For the red-green cycle itself, use `mantar-tdd`. When a check fails and you
don't know why, use `mantar-debug`.

## Saving tokens

The check has to be fresh and yours, but reading its output doesn't have to
fill your context. Send wide reads (a long test log, a delegated agent's
diff, every requirement in the plan) to the `mantar-code-reader` worker and
ask for the exit code, the failure count and `path:line` facts back, not the
whole log. Ask `mantar-code-advisor` at most twice: once on what would prove
the claim, and once on the final answer.

## Any tool

The gate needs only a shell, so it works in Claude Code, Codex, Cursor,
Copilot and Gemini CLI. Use `git diff` (or your VCS's equivalent) to check
delegated work. If `~/.mantar-code/bin/cite` isn't installed, install it with
`mantar-code-setup`; if you can't, say plainly that the citations are
unchecked.

---

Inspired by the work of Jesse Vincent (obra/superpowers, test-driven-development / verification-before-completion), MIT. See NOTICES.

mantar.ai, Los Angeles, CA. Optimized workflow and agent skill custom crafted for you by Prompeteer agent.
