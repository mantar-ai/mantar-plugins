---
name: mantar-debug
description: Find the root cause of a bug, failing test, flaky test, build break, slow path or any behavior nobody expected, before changing code. Use when something is broken, a test fails or flakes, a fix didn't work, or someone says "just try X". Runs four phases (investigate, compare, test one hypothesis, fix with a failing test first) and stops to question the design after three failed fixes.
---

# Mantar debug

Find why it breaks before you change anything. A fix aimed at a symptom is a
failed fix, even when the error goes away. Following these steps in spirit
but skipping one of them is still skipping it.

**The rule: no fix until the root cause is investigated.** Until Phase 1 is
done, you may not propose a fix.

## When to use it

Any technical problem: a failing test, a production bug, unexpected
behavior, slowness, a broken build, a failing integration.

Use it most when shortcuts feel tempting:

- there's time pressure, and guessing feels faster
- one quick fix looks obvious
- you have already tried several fixes
- the last fix didn't work
- you don't fully understand the problem

Don't skip it because the bug looks simple (simple bugs have causes too),
because you're in a hurry (rushing means doing it twice), or because someone
wants it fixed now (method beats thrashing on time).

Finish each phase before starting the next.

## Phase 1: Investigate the root cause

Before any fix:

1. **Read the error.** Don't skip errors or warnings; they often name the
   fix. Read the whole stack trace. Write down line numbers, file paths and
   error codes.
2. **Reproduce it every time.** Can you trigger it on demand? Write the exact
   steps. Does it fail on every run? If you can't reproduce it, gather more
   data. Don't guess.
3. **Check what changed.** Read `git diff` and recent commits. Look for new
   dependencies, config changes and differences between environments.
4. **Gather evidence across components.** When the path crosses several
   parts (CI to build to signing, API to service to database), add
   instrumentation at every boundary before proposing anything:
   - log what data enters each component
   - log what data leaves it
   - check that environment and config arrive at each layer
   - check the state at each layer

   Run it once to see where it breaks, read that evidence to find the failing
   component, then investigate that component only. For example, with a
   code-signing pipeline:

   ```bash
   # Layer 1, workflow: is the secret there?
   echo "IDENTITY: $([ -n "${IDENTITY:-}" ] && echo SET || echo UNSET)"
   # Layer 2, build script: did it reach the environment?
   printenv IDENTITY >/dev/null 2>&1 && echo "IDENTITY in environment" || echo "IDENTITY not in environment"
   # Layer 3, signing script: keychain state
   security list-keychains
   security find-identity -v
   # Layer 4, the signing itself
   codesign --sign "$IDENTITY" --verbose=4 "$APP"
   ```

   The output shows which hop fails, for example the secret reaches the
   workflow but not the build.
5. **Trace the bad value back.** When the error is deep in a call stack, use
   [root-cause tracing](references/root-cause-tracing.md). In short: where
   does the bad value come from? What called this with it? Keep going up
   until you reach the source. Fix it there, not where it surfaced.

## Phase 2: Compare with what works

1. **Find working examples.** Look for similar code in the same codebase that
   works. What does it do that the broken code doesn't?
2. **Read the reference in full.** When you're implementing a known pattern,
   read the reference implementation line by line, without skimming.
   Understand the whole pattern before you apply it.
3. **List every difference** between working and broken, however small.
   Don't assume a difference can't matter.
4. **List what it depends on:** other components, settings, config,
   environment, and the assumptions the code makes.

## Phase 3: Test one hypothesis

1. **State one hypothesis** in the form "I think X is the root cause because
   Y". Write it down and make it specific.
2. **Test it with the smallest change you can.** Change one variable at a
   time. Never fix several things at once.
3. **Check the result before going on.** If it worked, go to Phase 4. If it
   didn't, form a new hypothesis. Don't stack another fix on top.
4. **When you don't know, say so.** Write "I don't understand X". Don't
   pretend. Ask for help or research further.

## Phase 4: Fix it

1. **Write a failing test first.** It should be the simplest reproduction
   there is: an automated test if possible, a one-off script if the project
   has no test framework. It must exist and fail before you fix anything.
   `mantar-tdd` covers how to write it.
2. **Make one fix** that addresses the root cause you found. One change at a
   time. No "while I'm here" improvements and no refactoring folded in.
3. **Check the fix.** Does the test pass now? Did any other test break? Is
   the problem actually gone? Run `mantar-verify` before saying it's fixed.
4. **If the fix didn't work, stop.** Count the fixes you have tried. Fewer
   than 3: go back to Phase 1 with what you learned. Three or more: stop and
   question the design (step 5). Never try a fourth fix without that
   conversation.
5. **After three failed fixes, question the design.** Signs of a design
   problem:
   - each fix uncovers new shared state, coupling or a problem somewhere else
   - fixes need a large refactor to land
   - each fix creates new symptoms elsewhere

   Ask whether the pattern is sound at all, and whether it survives only
   from habit. Decide with the user whether to change the design or keep
   patching symptoms, and talk to them before trying more fixes. This is not
   a wrong guess about the cause. The design is wrong.

## Stop signs

If you catch yourself thinking any of these, stop and go back to Phase 1:

- "Quick fix for now, investigate later."
- "Just try changing X and see if it works."
- "Make several changes, then run the tests."
- "Skip the test, I'll check it by hand."
- "It's probably X, let me fix that."
- "I don't fully understand, but this might work."
- "The pattern says X, but I'll adapt it."
- Listing the main problems and their fixes before investigating.
- Proposing fixes before tracing the data.
- "One more try" after two or more failed attempts.
- Each fix shows a new problem in a different place.

After three failed fixes, question the design (Phase 4, step 5).

## When the user is telling you you're off track

| They say | It means |
| --- | --- |
| "Is that not happening?" | You assumed without checking. |
| "Will it show us…?" | You should have gathered evidence. |
| "Stop guessing." | You're proposing fixes without understanding. |
| "Ultra-think this." / "Think harder." | Question the basics, not just the symptoms. |
| "We're stuck?" (frustrated) | Your approach isn't working. |

When you hear these, stop and go back to Phase 1.

## Excuses, and the answer to each

| Excuse | Answer |
| --- | --- |
| "It's simple, no process needed." | Simple bugs have causes too, and the process is quick for them. |
| "It's an emergency, no time." | Method is faster than guess-and-check. |
| "Try this first, investigate after." | The first fix sets the pattern. Start right. |
| "I'll write the test once the fix works." | Untested fixes come back. A test first proves the fix. |
| "Several fixes at once saves time." | You can't tell which one worked, and it breeds new bugs. |
| "The reference is long; I'll adapt it." | Half-read patterns guarantee bugs. Read all of it. |
| "I see the problem, let me fix it." | Seeing the symptom isn't knowing the cause. |
| "One more try" (after two or more failed) | Three failures mean a design problem. Question the pattern. |

## At a glance

| Phase | What you do | Done when |
| --- | --- | --- |
| 1. Root cause | Read errors, reproduce, check changes, gather evidence | You know what fails and why |
| 2. Compare | Find working examples and compare | You've listed the differences |
| 3. Hypothesis | Form one theory, test it minimally | It's confirmed, or you have a new one |
| 4. Fix | Failing test, one fix, check | The bug is gone and the tests pass |

## When there's no root cause to fix

If the investigation shows the problem really is environmental, timing or
external:

1. You've still finished the process.
2. Write down what you investigated.
3. Add the right handling: a retry, a timeout or a clear error message.
4. Add logging or monitoring so the next person can investigate.

Be suspicious of this outcome: about 95% of "no root cause" findings are
investigations that stopped early.

## Techniques

Part of this skill, in `references/`:

- [Root-cause tracing](references/root-cause-tracing.md): follow a bad value
  back up the call stack to what started it.
- [Defense in depth](references/defense-in-depth.md): after fixing the cause,
  add checks at every layer so the bug can't happen again.
- [Condition-based waiting](references/condition-based-waiting.md): replace
  sleeps and fixed delays with waits on the real condition.
- `~/.mantar-code/bin/find-polluter` (installed by `mantar-code-setup`): find
  which test leaves a file or state behind, for example
  `~/.mantar-code/bin/find-polluter '.git' 'src/**/*.test.ts'`.

## Saving tokens

Send wide reads (all callers, every log line matching an error) to the
`mantar-code-reader` worker and ask for `path:line` facts back, not file
dumps. If your tool has no worker agents, run those reads yourself with
`grep` and keep only the `path:line` facts. Keep the hypothesis, the decision
and the fix in the main session. Ask `mantar-code-advisor` at most twice: once
before a design-level change, and once if three fixes have failed.

---

Inspired by the work of Jesse Vincent (obra/superpowers, systematic-debugging), MIT. See NOTICES.

mantar.ai, Los Angeles, CA. Optimized workflow and agent skill custom crafted for you by Prompeteer agent.
