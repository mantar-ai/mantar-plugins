# Root-cause tracing

Part of [mantar-debug](../SKILL.md). Use it to follow a bad value back up the
call stack to the place it was born, then fix it there.

## Why trace

The place a bug shows up is often far from the place it starts: `git init`
runs in the wrong folder, a file lands in the wrong place, a database opens
at the wrong path. The pull is to patch the line that threw. That only
treats a symptom.

**The rule:** walk back up the call chain until you reach the first thing
that went wrong, and fix it at that source.

## Deciding what to do

1. Is the bug surfacing deep in the stack? If not, ordinary Phase 1 work is
   enough.
2. If it is, can you trace it back one level at a time?
   - **Yes:** trace it to the original trigger, fix it there, and then add
     [defense in depth](defense-in-depth.md) as well. That second step is the
     better outcome, not an extra.
   - **No, you hit a dead end:** only then fix at the point where the
     symptom appears, and say that you couldn't trace further.

## When to use it

- The error fires deep in execution, not at the entry point.
- The stack trace shows a long chain of calls.
- You can't tell where the invalid data came from.
- You need to find which test, or which piece of code, sets the problem off.

## The five steps

**1. Write down the symptom exactly.**

```
Error: git init failed in ~/project/packages/core
```

**2. Find the code that directly causes it.** Which line actually does the
failing thing?

```typescript
await execFileAsync('git', ['init'], { cwd: projectDir });
```

**3. Ask what called that code.** Build the chain one caller at a time:

```text
WorktreeManager.createSessionWorktree(projectDir, sessionId)
  <- Session.initializeWorkspace()
  <- Session.create()
  <- a test calling Project.create()
```

**4. Keep climbing, and look at the value that was passed.** Here
`projectDir` was `''`. An empty string given as `cwd` falls back to
`process.cwd()`, which in this case was the source code folder.

**5. Find the original trigger.** Where did the empty string come from?

```typescript
const ctx = setupCoreTest();            // tempDir is '' until beforeEach runs
Project.create('name', ctx.tempDir);    // read at the top level, too early
```

## Add a stack trace when you can't trace by hand

Log right before the risky operation, with enough context to see who asked
for it:

```typescript
// Temporary probe: who calls git init, and with what?
async function gitInit(directory: string) {
  console.error('DEBUG git init:', {
    directory,
    cwd: process.cwd(),
    nodeEnv: process.env.NODE_ENV,
    stack: new Error().stack,
  });
  await execFileAsync('git', ['init'], { cwd: directory });
}
```

In tests, write with `console.error()`. A logger may be silenced in the test
run, so its output never shows.

Run the suite and keep only the probe lines:

```bash
npm test 2>&1 | grep 'DEBUG git init'
```

Then read the captured stacks for:

- test file names
- the line number that sets off the call
- a pattern: is it always the same test, or the same argument?

### Tips for useful stack traces

- **In tests,** use `console.error`, since the logger may be suppressed.
- **Log before the dangerous step,** not after it has already failed.
- **Include context:** the directory, `cwd`, relevant environment variables
  and a timestamp.
- **Capture the stack:** `new Error().stack` prints the whole call chain.

## Find the test that leaves pollution behind

When a file or folder appears during a test run and you don't know which test
made it, use the bisection tool installed by `mantar-code-setup`:

```bash
~/.mantar-code/bin/find-polluter '.git' 'src/**/*.test.ts'
```

It runs the matching test files one at a time and stops at the first one
that creates the path. Run it with no arguments to see its usage. Set
`MANTAR_TEST_CMD` to use a test command other than `npm test --`.

## A worked case: the empty `projectDir`

**Symptom:** a `.git` folder appeared in `packages/core/`, which is source
code, not a temp folder.

**The chain, from the symptom back to the trigger:**

1. `git init` ran in `process.cwd()` because its `cwd` argument was empty.
2. `WorktreeManager` had been called with an empty `projectDir`.
3. `Session.create()` had passed that empty string along.
4. The test read `context.tempDir` before `beforeEach` had run.
5. `setupCoreTest()` starts out returning `{ tempDir: '' }`.

**Root cause:** a top-level variable was initialized from a value that was
still empty.

**Fix at the source:** `tempDir` became a getter that throws if anything
reads it before `beforeEach`.

**Then defense in depth, four layers:**

- Layer 1: `Project.create()` validates the directory.
- Layer 2: `WorkspaceManager` checks that it isn't empty.
- Layer 3: a `NODE_ENV` guard refuses `git init` outside the temp folder
  (`tmpdir`).
- Layer 4: a stack trace is logged before every `git init`.

## The principle, as a loop

1. You found the immediate cause.
2. Can you go one level up? If no, you're at a dead end. Even then, never
   treat patching the symptom alone as the real fix: patch it, say you
   couldn't trace further, and still add the layers in step 6.
3. If yes, trace back one level and ask: is this the source?
4. Not yet: keep tracing back.
5. Yes: fix at the source.
6. Then add validation at each layer the data passes through, so the bug
   becomes impossible rather than merely fixed.

Never fix only the line where the error appears. Trace it back to what
started it.

## What it achieved

In the session behind this technique (2025-10-03):

- the root cause was found through a 5-level trace
- it was fixed at the source with getter validation
- four layers of defense were added
- 1847 tests passed with zero pollution

---

Inspired by the work of Jesse Vincent (obra/superpowers, systematic-debugging), MIT. See NOTICES.

mantar.ai, Los Angeles, CA. Optimized workflow and agent skill custom crafted for you by Prompeteer agent.
