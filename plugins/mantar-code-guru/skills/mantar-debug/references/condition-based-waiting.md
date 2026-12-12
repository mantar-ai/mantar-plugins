# Condition-based waiting

Part of [mantar-debug](../SKILL.md). Use it to replace sleeps and fixed
delays in tests with waits on the thing you actually need.

## The problem with fixed delays

A flaky test often guesses how long something takes and sleeps for that
long. That guess is a race: it passes on a fast laptop and fails on a loaded
machine or in CI.

**The rule:** wait for the condition you care about, never for a guess at
how long it takes to come true.

## Deciding what to do

1. Does the test use `setTimeout`, `sleep` or a similar fixed delay? If not,
   this technique doesn't apply.
2. If it does, is the test checking timing behavior itself?
   - **Yes:** keep the delay, and write down why it is needed (see
     [when a fixed delay is right](#when-a-fixed-delay-is-right)).
   - **No:** replace the delay with a condition-based wait.

## When to use it

- Tests contain arbitrary delays: `setTimeout`, `sleep`, `time.sleep()`.
- The test is flaky: it passes sometimes and fails under load.
- Tests time out when run in parallel.
- A test has to wait for an async operation to finish.

## When not to use it

- The test checks real timing behavior, such as a debounce or throttle
  interval.
- Even then, any fixed delay you keep needs a comment that says why.

## The core change

```typescript
// Before: a guess about timing
await new Promise((r) => setTimeout(r, 50));
const result = getResult();
expect(result).toBeDefined();

// After: wait until the result exists
await waitFor(() => getResult() !== undefined, 'result to be defined');
const result = getResult();
expect(result).toBeDefined();
```

## Common waits

| You're waiting for | Condition |
| --- | --- |
| An event | `waitFor(() => events.find(e => e.type === 'DONE'))` |
| A state | `waitFor(() => machine.state === 'ready')` |
| A count | `waitFor(() => items.length >= 5)` |
| A file | `waitFor(() => fs.existsSync(path))` |
| Several things at once | `waitFor(() => obj.ready && obj.value > 10)` |

(Pass a description as the second argument in real code; it goes into the
timeout message.)

## The helpers

Copy these into your test utilities. They have no dependencies beyond a small
`EventSource` interface, which you implement over whatever your code uses to
record events (a thread store, a message bus, an emitter's log).

Every helper shares the same behavior:

- It checks the condition once immediately, before any waiting.
- It then polls every 10 ms.
- It reads fresh data on every poll; nothing is cached before the loop.
- It gives up after `timeoutMs`, which defaults to 5000 ms, and rejects with
  a clear message.

```typescript
// Shared polling core. Every helper below goes through it, so the timing
// rules (immediate first check, 10 ms poll, 5000 ms default) live in one place.
const POLL_INTERVAL_MS = 10;
const DEFAULT_TIMEOUT_MS = 5000;

function pollUntil<T>(
  check: () => T | undefined | null | false,
  timeoutMessage: () => string,
  timeoutMs: number,
): Promise<T> {
  return new Promise((resolve, reject) => {
    const startedAt = Date.now();
    const tick = () => {
      const found = check(); // fresh read on every poll
      if (found) {
        resolve(found);
      } else if (Date.now() - startedAt > timeoutMs) {
        reject(new Error(timeoutMessage()));
      } else {
        setTimeout(tick, POLL_INTERVAL_MS);
      }
    };
    tick(); // first check runs right away
  });
}

/**
 * Wait until `condition` returns something truthy, and return that value.
 * Example: await waitFor(() => machine.state === 'ready', 'machine ready');
 */
export function waitFor<T>(
  condition: () => T | undefined | null | false,
  description: string,
  timeoutMs = DEFAULT_TIMEOUT_MS,
): Promise<T> {
  return pollUntil(
    condition,
    () => `Timeout waiting for ${description} after ${timeoutMs}ms`,
    timeoutMs,
  );
}

/** One recorded event. `type` is a name such as 'TOOL_RESULT'. */
export interface RecordedEvent {
  type: string;
  data?: Record<string, unknown>;
}

/** Anything that can list the events recorded so far for a thread. */
export interface EventSource {
  getEvents(threadId: string): RecordedEvent[];
}

/**
 * Wait for the first event of a given type in a thread, and return it.
 * Example: await waitForEvent(events, threadId, 'TOOL_RESULT');
 */
export function waitForEvent(
  source: EventSource,
  threadId: string,
  eventType: string,
  timeoutMs = DEFAULT_TIMEOUT_MS,
): Promise<RecordedEvent> {
  return pollUntil(
    () => source.getEvents(threadId).find((e) => e.type === eventType),
    () => `Timeout waiting for ${eventType} event after ${timeoutMs}ms`,
    timeoutMs,
  );
}

/**
 * Wait until at least `count` events of a type exist, and return all of them.
 * Example (first reply plus its continuation):
 *   await waitForEventCount(events, threadId, 'AGENT_MESSAGE', 2);
 */
export function waitForEventCount(
  source: EventSource,
  threadId: string,
  eventType: string,
  count: number,
  timeoutMs = DEFAULT_TIMEOUT_MS,
): Promise<RecordedEvent[]> {
  let seen = 0;
  return pollUntil(
    () => {
      const matching = source.getEvents(threadId).filter((e) => e.type === eventType);
      seen = matching.length;
      return matching.length >= count ? matching : undefined;
    },
    () =>
      `Timeout waiting for ${count} ${eventType} events after ${timeoutMs}ms (got ${seen})`,
    timeoutMs,
  );
}

/**
 * Wait for the first event that passes `predicate`, for when the type alone
 * isn't enough and you need to look at the event's data.
 * Example:
 *   await waitForEventMatch(
 *     events, threadId,
 *     (e) => e.type === 'TOOL_RESULT' && e.data?.id === 'call_123',
 *     'TOOL_RESULT with id=call_123',
 *   );
 */
export function waitForEventMatch(
  source: EventSource,
  threadId: string,
  predicate: (event: RecordedEvent) => boolean,
  description: string,
  timeoutMs = DEFAULT_TIMEOUT_MS,
): Promise<RecordedEvent> {
  return pollUntil(
    () => source.getEvents(threadId).find(predicate),
    () => `Timeout waiting for ${description} after ${timeoutMs}ms`,
    timeoutMs,
  );
}
```

The timeout messages, exactly:

- `waitFor`: `Timeout waiting for <description> after <timeoutMs>ms`
- `waitForEvent`: `Timeout waiting for <eventType> event after <timeoutMs>ms`
- `waitForEventCount`: `Timeout waiting for <count> <eventType> events after <timeoutMs>ms (got <n>)`
- `waitForEventMatch`: `Timeout waiting for <description> after <timeoutMs>ms`

## A real before and after

These helpers came out of a real test suite, where swapping arbitrary
timeouts for these waits fixed 15 flaky tests. One of those tests sent a message that
started two tool calls, aborted, and then checked the results.

Before, it slept and hoped:

```typescript
const sending = agent.sendMessage('Execute tools');
await new Promise((r) => setTimeout(r, 300)); // hope both tools start within 300 ms
agent.abort();
await sending;
await new Promise((r) => setTimeout(r, 50));  // hope the results land within 50 ms
expect(toolResults.length).toBe(2);           // fails at random
```

After, it waits for what it needs:

```typescript
const sending = agent.sendMessage('Execute tools');
await waitForEventCount(events, threadId, 'TOOL_CALL', 2);   // both tools have started
agent.abort();
await sending;
await waitForEventCount(events, threadId, 'TOOL_RESULT', 2); // both results are in
expect(toolResults.length).toBe(2);                          // passes every time
```

The lesson: each sleep was standing in for a specific event. Name the event
and wait for it, and the race disappears. Measured on that test: the pass
rate went from 60% to 100%, and it ran 40% faster.

## Mistakes to avoid

| Mistake | Fix |
| --- | --- |
| Polling too fast, such as `setTimeout(check, 1)`, burns CPU. | Poll every 10 ms. |
| No timeout: the loop runs forever if the condition never comes true. | Always set a timeout, with an error that says what you waited for. |
| Stale data: reading state once before the loop and checking that copy. | Call the getter inside the loop so every poll sees fresh data. |

## When a fixed delay is right

Sometimes the behavior under test is itself timed. Then a fixed delay is
correct, as long as it follows a condition-based wait:

```typescript
// The tool emits a tick every 100 ms; we need 2 ticks to see partial output.
await waitForEvent(events, threadId, 'TOOL_STARTED'); // first: wait for the trigger
await new Promise((r) => setTimeout(r, 200));          // then: 200 ms = 2 ticks at 100 ms
```

A fixed delay is acceptable only when all three hold:

1. You first wait for the condition that starts the timed behavior.
2. The length comes from known timing, not a guess.
3. A comment says why that length is right.

## What it achieved

In the debugging session behind this technique (2025-10-03):

- 15 flaky tests fixed across 3 files
- pass rate up from 60% to 100%
- the suite ran 40% faster
- the race conditions were gone

---

Inspired by the work of Jesse Vincent (obra/superpowers, systematic-debugging), MIT. See NOTICES.

mantar.ai, Los Angeles, CA. Optimized workflow and agent skill custom crafted for you by Prompeteer agent.
