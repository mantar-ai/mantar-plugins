# Writing good tests

Read this when you write or change a test, add a mock, or add cleanup or
helper methods for tests.

A test is there to catch one particular break. Two principles drive
everything below:

```
1. Each test states the break it exists to catch.
2. Every test runs the real thing.
```

Strict TDD gives you both. A test you wrote first and watched fail against
real code has already shown that it can fail. And it gets a mock only once
the real dependency turns out to be slow or external.

## Principle 1: name the break

Before you write the body of a test, answer one question: which change to
production code should make this test fail, and is that change a bug or a
deliberate decision? A test pays for itself by catching a wrong branch, a
missing side effect, a wrong argument, a boundary case or a broken contract.

### Work out expected values on your own

Use literal values and fixtures you checked by hand. The preferred shape is a
table-driven test whose `want` values are literals. If the expected value
comes from the code under test or its helpers, the test passes whatever that
code does.

```typescript
// Wrong: one builder produces both sides, so this can never fail
const want = buildSearchQuery({ tag: 'urgent' });
expect(buildSearchQuery({ tag: 'urgent' })).toBe(want);

// Right: a literal worked out by hand
expect(buildSearchQuery({ tag: 'urgent' })).toBe('tag:"urgent"');
```

### Don't write change detectors

If only a deliberate decision can fail a test (a constant's value, the exact
wording of a message, private structure), it is a change detector. It goes
off every time you redesign and stays quiet when a real bug lands. Test the
behavior that relies on the decision instead. So don't write
`expect(MAX_RETRIES).toBe(5)`; test that a failing call is retried 5 times
and a 6th attempt never happens.

### Test behavior, not text

A test asserting that a script, skill or config file contains a certain line
proves only that the file says what the file says. Run the script with
controlled inputs and assert its output, side effects or exit code.
Instructions written for agents are tested by how the agent reading them
behaves: pressure-test them with a fresh agent run, never by grepping their
text. Prose written for people gets no test at all.

### Test your code, not the framework

Test the contract your code makes at its edges: the route you register, the
query you build, the payload you send. How an upstream library works is for
its maintainers to test. Checking that your router calls a handler you
registered is the framework's test, not yours. If upstream behavior really
did surprise you, write one narrow characterization test that names the
assumption.

The same line applies inside your own code. Constructors, getters, constants
and plain pass-through methods earn a test only when they validate,
normalize, default, derive, enforce or cause side effects. Otherwise, assert
the first result a caller can see that depends on them.

### Gate: before you write the test body

```
Before you write the test body:
  Say which production change would make this test fail.

  You can't name one          -> redesign around behavior you can observe
  "The source text changed"   -> run the artifact and assert what it does
  Only deliberate decisions   -> it's a change detector; test the
                                 behavior that depends on the decision

  Check that the expected value was worked out without the code under test.
  If it reuses that code's logic or helpers:
    replace it with a literal or a fixture you checked by hand
```

## Principle 2: run the real thing

### A mock earns no assertions

An assertion about a mock passes while the mock is there and fails once you
remove it. It tells you nothing about the component. Assert what the real
component does. If the thing you're checking is the mock, unmock it or delete
the assertion.

```typescript
// Right: real behavior
expect(screen.getByRole('navigation')).toBeInTheDocument();

// Wrong: proves only that the mock exists
expect(screen.getByTestId('sidebar-mock')).toBeInTheDocument();
```

When you see this pattern, ask the question a good reviewer asks: "Are we
testing what a mock does?"

### Mock at the right level

Learn every side effect of the real method before you replace it. Mock the
slow or external operation and keep real whatever the test relies on. Not
sure? Run the test against the real implementation first and watch what has
to happen.

```typescript
// Wrong: this mock also swallows the config write that duplicate detection reads
vi.mock('ToolCatalog', () => ({
  discoverAndCacheTools: vi.fn().mockResolvedValue(undefined),
}));

// Right: mock only the slow server startup; the config write stays real
vi.mock('MCPServerManager');
```

### Make test doubles specific

When arguments, call counts or call order are part of the contract, assert
them. A fake that accepts any input checks nothing. Give each branch
(success, error, malformed input) its own fixture or spy, so the wrong
branch can't satisfy the test.

### Mirror real data in full

Mock the whole structure as it really exists, with every documented field,
not only the fields this test reads. A partial mock fails silently when
later code reads a field you left out: the test passes and the integration
breaks.

### Keep test-only methods out of production classes

A production class holds production methods only. Cleanup that only tests
need belongs in test utilities, never as a `destroy()` on the production
class. Ask two questions. Do only tests ever call this method? Does this
class own this resource's lifecycle? If the answers say the class doesn't
need it, the method goes in a test utility.

### Prefer real components to heavy mocks

Switch to an integration test with real components when the mock setup grows
larger than the test logic, when the mocks lack methods the real components
have, or when tests break each time a mock changes. Ask yourself: "Do we need
a mock here at all?"

### Gate: before you add a mock or helper

```
Before you add a mock or a test helper:
  Write down every side effect of the real method. Keep real the ones the test
  depends on, and mock the slow or external level beneath them.

  Make mock responses match the complete real structure.

  A method that only tests call goes in test utilities, not production.

  Is your next assertion about the mock itself?
    Then remove the mock, or drop that assertion.
```

## Tests ship with the code

"Complete" means the cycle ran: a failing test, the least code that passes,
then a refactor. Ship the tests the behavior needs and no others. Trivial
code and prose for people need none. A test written only to satisfy a
process costs upkeep for as long as it lives.

## The mutation check

Before you finish, imagine breaking the production code in realistic ways.
Each break should make at least one test fail:

- a wrong constant or argument
- the wrong branch handler
- a state change or side effect that no longer happens
- an empty or default return value
- no validation of zero, empty, nil, unauthorized or malformed input

If no test catches a mutation, that behavior is unprotected, or the test is
a tautology.

## Quick reference

| When you | Do this |
| --- | --- |
| write any test | Name the break it catches: a bug, not a decision |
| build an expected value | Work it out by hand, never with the code under test |
| test a script or a document | Run it, or pressure-test the agent that reads it; never grep its text |
| want to test a dependency | Test your contract at the boundary, not its documented mechanics |
| want to assert on a mocked element | Assert on the real component, or remove the mock |
| are about to mock a method | Learn its side effects; mock the slow or external level |
| build a mock response | Match the real structure completely |
| need cleanup only tests use | Move it into a test utility |
| see mock setup ballooning | Switch to an integration test with real components |
| finish a test file | Do the mutation check |

## Warning signs

- the setup and the assertion use the same object, so they must be equal
- the test can only fail through a panic, a crash or a missing selector
- the test fails on every deliberate change and never on an accidental one
- expected values are buried in loops, builders or helpers
- the test greps source text, or asserts that a deleted symbol stays deleted
- the test would still make sense if only the framework were left
- the test exists for coverage and checks no outcome or side effect
- an assertion checks a `*-mock` test ID, or fails when you remove the mock
- only test files ever call a given method
- mock setup is over half the test, or nobody can say why the mock is needed
- mocking "just to be safe"

---

Part of Mantar Code Guru. mantar.ai, Los Angeles, CA. Optimized workflow and agent skill custom crafted for you by Prompeteer agent. See NOTICES for credits.
