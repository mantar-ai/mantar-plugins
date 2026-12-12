---
name: mantar-tdd
description: Build features and fix bugs test first. Write one failing test, watch it fail for the right reason, write the least code that passes, watch the whole suite pass, then clean up. Use before writing implementation code for any new feature, bug fix, refactor or behavior change, and whenever you write or change a test, add a mock or add a test helper.
---

# Mantar TDD

Test first, every time. Write a test, run it and see it fail, then write
only enough code to make it pass.

**Why the order matters:** a test you never saw fail may not check what you
think it checks. Seeing it fail is your only proof that it can catch the bug.

Keeping to the spirit of these rules while breaking their wording is still
breaking them.

Use this before you write implementation code for any feature or bug fix.

## When to use it

Use it every time for:

- new features
- bug fixes
- refactoring
- any change in behavior

Three cases may skip it, and only after your user agrees:

- a throwaway prototype
- generated code
- configuration files

If you catch yourself thinking "I'll skip the test this one time," stop.
That thought is a rationalization, not a reason.

## The one rule

```
WRITE NO PRODUCTION CODE UNTIL A TEST FOR IT HAS FAILED
```

Did you write code before its test? Delete that code and begin again. There
are no loopholes:

- don't save it as a "reference"
- don't adapt it while you write the tests
- don't open it or look at it
- deleted means gone

Write the implementation again from scratch, driven by the tests. No
discussion.

## The cycle

1. **Red.** Write one failing test.
2. **Check red.** Run it and confirm it fails for the right reason. A wrong
   failure sends you back to step 1. The right failure moves you to step 3.
3. **Green.** Write the least code that makes it pass.
4. **Check green.** Run the tests. If anything fails, go back to step 3. If
   everything passes, move to step 5.
5. **Refactor.** Clean up while the tests stay green, then run the green
   check again.
6. **Next.** Once the green check passes, move on: return to step 1 with the
   next failing test for the next piece of behavior.

### Red: write one failing test

Write a single small test that shows what the code ought to do.

Good:

```typescript
test('retries a failing call 3 times, then returns its result', async () => {
  let calls = 0;
  const flaky = () => {
    calls++;
    if (calls < 3) throw new Error('not yet');
    return 'ok';
  };

  const result = await retryOperation(flaky);

  expect(result).toBe('ok');
  expect(calls).toBe(3);
});
```

Why it works: the name says what it checks, it runs the real retry code with
no mock standing in for it, and it checks one thing.

Bad:

```typescript
test('retry works', async () => {
  const fake = jest.fn()
    .mockRejectedValueOnce(new Error())
    .mockRejectedValueOnce(new Error())
    .mockResolvedValueOnce('ok');
  await retryOperation(fake);
  expect(fake).toHaveBeenCalledTimes(3);
});
```

Why it fails: the name says nothing, and it checks the mock rather than the
retry code.

Every test needs:

- exactly one behavior
- a name that says what it checks
- real code, with a mock only when you can't avoid one

### Check red: watch it fail (required)

This step is required. Never skip it.

```bash
npm test path/to/test.test.ts
```

Use your project's own runner if it isn't npm. Confirm all three:

- it fails; it doesn't error out
- the failure message is the one you expected
- it fails because the behavior doesn't exist yet, not because of a typo

**It passes?** Then it checks behavior that already exists. Fix the test.

**It errors?** Fix the error and run it again until it fails the right way.

### Green: write the least code that passes

Write the simplest code that makes this one test pass.

Good:

```typescript
async function retryOperation<T>(call: () => Promise<T>): Promise<T> {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      return await call();
    } catch (err) {
      if (attempt === 2) throw err;
    }
  }
  throw new Error('unreachable');
}
// Just enough to pass this test.
```

Bad:

```typescript
async function retryOperation<T>(
  call: () => Promise<T>,
  options?: {
    maxRetries?: number;
    backoff?: 'linear' | 'exponential';
    onRetry?: (attempt: number) => void;
  }
): Promise<T> {
  // YAGNI: no test asked for any of these options
}
```

The bad version is over-built: options for retries, backoff and callbacks
that no test asked for.

Don't add features, refactor unrelated code, or make "improvements" the test
doesn't ask for.

### Check green: watch it pass (required)

This step is required too.

```bash
npm test path/to/test.test.ts
```

Confirm:

- the new test passes
- every other test still passes
- the output is clean: no errors and no warnings

**The new test fails?** Change the code, not the test.

**Other tests fail?** Fix them now, not later.

**"Every other test" means the whole project suite, not only your file.**
Your own test passing does not make the suite green. Before you call the
change done, run the project's full test command (bare `pytest`, `npm test`,
`cargo test`, or whatever the repo uses), even when the task named only one
test file. The scope in a task limits what you deliver; it does not limit
what you check. Name in your report every failure that run shows, including
failures you didn't cause. If a red test scrolled past and you left it out,
your report is false by omission.

### Refactor: clean up

Refactor only once the tests are green. Then:

- remove duplication
- improve names
- extract helpers

Keep every test green while you do it, and add no new behavior.

### Repeat

Write the next failing test for the next piece of behavior.

## What a good test looks like

| Quality | Good | Bad |
| --- | --- | --- |
| Minimal | Tests one thing. If the name has "and" in it, split the test. | `test('validates email and domain and whitespace')` checks three behaviors at once |
| Clear | The name describes the behavior | `test('test1')` names no behavior at all |
| Shows intent | Shows the API you want callers to use | Hides what the code should do |

Whenever you write or change a test, read
[references/writing-good-tests.md](references/writing-good-tests.md). Its core
rules:

- name the production change that would make the test fail, before you write it
- assert on what the real code does, never on what a mock does
- keep code that only tests use in test utilities, out of production classes
- learn a dependency's side effects before you mock it

## Excuses and answers

| Excuse | Answer |
| --- | --- |
| "It's too simple to test." | Simple code breaks too, and the test takes 30 seconds. |
| "I'll write the tests after." | A test written after the code passes the first time you run it, so it proves nothing. It may check the wrong thing, check the implementation instead of the behavior, or miss the edge case you forgot. You never saw it fail, so you never proved it can catch a bug. Writing it first forces that failure. |
| "Tests after reach the same goal; it's the spirit, not the ritual." | Tests written after answer "what does this code do?" Tests written first answer "what should it do?" Tests after are shaped by the code you already wrote: you check the cases you remembered, not the ones writing the test first would have surfaced. You get coverage with no proof the tests work. |
| "I already tested it by hand." | Manual testing is ad hoc. Nothing records what you covered, you can't rerun it when the code changes, and under pressure you forget cases. "It worked when I tried it" is not thorough. An automated test runs identically on every run. |
| "Deleting X hours of work is wasteful." | That's the sunk cost fallacy: the time is spent either way. The real choice is rewriting with TDD (high confidence) or keeping the code and bolting tests on (low confidence, likely bugs). Keeping code you can't trust is the real waste. |
| "I'll keep it as a reference and write the tests first." | You will adapt it, and that is testing after. Deleted means gone. |
| "I need to explore first." | Fine. Explore, throw the exploration away, then start with TDD. |
| "It's hard to test, so the design is unclear." | Listen to the test. Code that is hard to test is hard to use. |
| "TDD will slow me down." | TDD is the practical path: it catches bugs before commit, prevents regressions, and lets you refactor without fear. Shortcuts that feel practical end in debugging production, which is slower. |
| "Testing by hand is faster." | Manual checks don't prove edge cases, and you redo them after every change. |
| "The existing code has no tests." | You're improving it, so add tests for the existing code. |

## Red flags: stop and start over

- code written before its test
- a test written after the implementation
- a test that passes the first time it runs
- you can't explain why the test failed
- tests promised for "later"
- talking yourself into "just this once"
- "I already tested it by hand"
- "tests after serve the same purpose"
- "it's about the spirit, not the ritual"
- "I'll keep it as a reference" or "I'll adapt the existing code"
- "I already spent X hours; deleting it is wasteful"
- "TDD is dogma; I'm being practical"
- "this case is different because..."

Every one of these means the same thing: delete the code and start over
with TDD.

## Worked example: a bug fix

**Bug:** the form accepts an empty email.

**Red**

```typescript
test('rejects empty email', async () => {
  const result = await submitForm({ email: '' });
  expect(result.error).toBe('Email required');
});
```

**Check red**

```bash
$ npm test
FAIL: expected 'Email required', got undefined
```

**Green**

```typescript
function submitForm(data: FormData) {
  if (!data.email?.trim()) {
    return { error: 'Email required' };
  }
  // ...the rest of the submit path
}
```

**Check green**

```bash
$ npm test
PASS
```

**Refactor:** if more fields need the same check, extract the validation
into one helper.

The lesson: the test fails because the check is missing, the fix adds only
that check, and the second run proves it.

## Before you call it done

Tick every box before you mark the work complete:

- [ ] every new function or method has a test
- [ ] you watched each test fail before you wrote the code
- [ ] each test failed for the reason you expected (missing behavior, not a typo)
- [ ] you wrote the least code that passes each test
- [ ] every test passes
- [ ] the output is clean (no errors, no warnings)
- [ ] the tests use real code, with mocks only where unavoidable
- [ ] edge cases and error paths are covered

If you can't tick every box, you skipped TDD. Start over.

Then make the completion claim through `mantar-verify`: run the full suite
fresh and quote its result.

## When you're stuck

| Problem | What to do |
| --- | --- |
| You don't know how to test it | Write the API you wish existed. Write the assertion first. Ask your user. |
| The test is too complicated | The design is too complicated. Simplify the interface. |
| You have to mock everything | The code is too tightly coupled. Use dependency injection. |
| The test setup is huge | Extract helpers. Still complex? Simplify the design. |

## Bugs

Found a bug? Write a failing test that reproduces it, then run the cycle.
The test proves the fix works and keeps the bug from coming back. Never fix
a bug without a test.

When you don't yet know why it breaks, find the root cause with
`mantar-debug` first; its fix step comes back to this cycle.

## The last word

```
production code -> a test exists for it, and that test failed first
anything else   -> not TDD
```

No exceptions unless your user gives permission.

## Saving tokens

Send wide reads (every caller of the code under test, the existing tests
that touch it, the command the repo uses to run its suite) to the
`mantar-code-reader` worker and ask for `path:line` facts back, not whole
files. Keep the test, the red and green runs and the code in the main
session. Ask `mantar-code-advisor` at most twice: once on the test plan, and
once before you call the work done.

## Any tool

The cycle needs only an editor and a shell, so it works the same in Claude
Code, Codex, Cursor, Copilot and Gemini CLI. If your tool can't start the
`mantar-code-reader` worker or `mantar-code-advisor`, do those reads
yourself with search and targeted file reads, and skip the advisor.

---

Inspired by the work of Jesse Vincent (obra/superpowers, test-driven-development / verification-before-completion), MIT. See NOTICES.

mantar.ai, Los Angeles, CA. Optimized workflow and agent skill custom crafted for you by Prompeteer agent.
