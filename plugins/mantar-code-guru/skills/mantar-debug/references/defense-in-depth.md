# Defense in depth

Part of [mantar-debug](../SKILL.md). Use it after you have fixed a root cause
that came from invalid data, so that the same bad data can't get through
again by another route.

## Why one check isn't enough

Once a bug caused by bad data is fixed, one validation in one place feels
like enough. It isn't. Another code path can go around it, a later refactor
can remove it, and a mock can skip it entirely.

**The rule:** check the data at every layer it passes through, so the bug
can't happen by construction.

- One check says "we fixed the bug".
- A check at every layer says "we made the bug impossible".

Each layer catches a different kind of failure:

- Validation at the entry point catches most bugs.
- Validation in the business logic catches the edge cases.
- Environment guards block operations that are only dangerous in some
  contexts.
- Debug logging helps when every other layer has failed.

## The four layers

### Layer 1: validate at the entry point

**Job:** turn away input that is plainly invalid, right at the API boundary.

```typescript
function createProject(name: string, workingDirectory: string) {
  if (!workingDirectory || workingDirectory.trim() === '') {
    throw new Error('workingDirectory cannot be empty');
  }
  if (!existsSync(workingDirectory)) {
    throw new Error(`workingDirectory does not exist: ${workingDirectory}`);
  }
  if (!statSync(workingDirectory).isDirectory()) {
    throw new Error(`workingDirectory is not a directory: ${workingDirectory}`);
  }
  // Input is sane; carry on.
}
```

### Layer 2: validate in the business logic

**Job:** make sure the data makes sense for this particular operation.

```typescript
function initializeWorkspace(projectDir: string, sessionId: string) {
  if (!projectDir) {
    throw new Error('projectDir required for workspace initialization');
  }
  // Carry on.
}
```

### Layer 3: guard the environment

**Job:** refuse operations that are dangerous in a specific context.

```typescript
async function gitInit(directory: string) {
  // During tests, git init may only touch the temp folder.
  if (process.env.NODE_ENV === 'test') {
    const target = normalize(resolve(directory));
    const tempRoot = normalize(resolve(tmpdir()));
    if (!target.startsWith(tempRoot)) {
      throw new Error(
        `Refusing git init outside temp dir during tests: ${directory}`
      );
    }
  }
  // Carry on.
}
```

### Layer 4: instrument for forensics

**Job:** record the context you'll need to reconstruct what happened.

```typescript
async function gitInit(directory: string) {
  logger.debug('About to git init', {
    directory,
    cwd: process.cwd(),
    stack: new Error().stack,
  });
  // Carry on.
}
```

## How to apply it

For each bug you fix:

1. **Trace the data flow.** Where does the bad value start, and where is it
   used? ([Root-cause tracing](root-cause-tracing.md) covers this.)
2. **Map every checkpoint** the data passes through on the way.
3. **Add a check at each layer:** entry, business logic, environment, debug.
4. **Test every layer on its own.** Go around layer 1 on purpose and confirm
   that layer 2 still catches the bad value, and so on down.

## The case this came from

**Bug:** an empty `projectDir` made `git init` run inside the source code.

**How the data flowed:**

1. Test setup produced an empty string.
2. `Project.create(name, '')`
3. `WorkspaceManager.createWorkspace('')`
4. `git init` ran in `process.cwd()`.

**The four layers that were added:**

- Layer 1: `Project.create()` checks that the directory is not empty, exists
  and is writable.
- Layer 2: `WorkspaceManager` checks that `projectDir` is not empty.
- Layer 3: `WorktreeManager` refuses to `git init` outside `tmpdir` during
  tests.
- Layer 4: a stack trace is logged before every `git init`.

**Result:** all 1847 tests passed, and the bug could no longer be reproduced.

## What the case taught

Every one of the four layers turned out to be needed. While testing, each
layer caught bugs that the other three let through:

- Some code paths never went through the entry-point check.
- Mocks skipped the business-logic checks.
- Edge cases on other platforms needed the environment guard.
- The debug logging exposed callers using the code in ways it wasn't built
  for.

Don't stop after one check. Put one at every layer.

---

Inspired by the work of Jesse Vincent (obra/superpowers, systematic-debugging), MIT. See NOTICES.

mantar.ai, Los Angeles, CA. Optimized workflow and agent skill custom crafted for you by Prompeteer agent.
