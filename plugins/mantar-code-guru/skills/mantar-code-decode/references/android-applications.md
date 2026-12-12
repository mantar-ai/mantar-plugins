# Android applications

Rely on the Android tools that the connected server advertises. Both the
repository's main branch and npm 4.1.0 ship this tool family, but adding the
skill can't give an older server tools it doesn't have.

## Tools in order

1. `inspect_android_package` on the caller's APK path. It returns the
   package identity, manifest declarations, coverage and inline Evidence.
2. `search_android_classes` to find candidate classes.
3. `inspect_android_class` to list one class's members.
4. `inspect_android_method` to decompile a method.
5. `trace_android_references` to find incoming static references.

Every call takes its own APK path and explicit selectors. Don't open a native
session first. When a method name is overloaded, take the `overload_index`
from the class inventory rather than guessing.

## Prerequisites

- The JADX provider needs a headless JADX MCP JAR 0.7.1, supplied separately.
- It needs Java 17 or newer, and a full JDK that includes `jdk.compiler` on
  every host.
- `REA_JADX_MCP_JAR` sets the absolute path to that JAR. `JAVA_HOME` can pick
  the Java runtime; on Windows it resolves to `bin\java.exe`.
- Optional `REA_JADX_HEAP_MIB` sets the JVM heap.
- REA setup neither installs nor configures the JAR, and the doctor's provider
  scopes check Hopper and Ghidra, not JADX. Work with the tools already there,
  and report any missing prerequisite in terms of this Android task.

## Hosts and process model

Linux and macOS run JADX inside the POSIX owned-process boundary. Windows x64
needs the matching bundled native controls and runs it in an owned Job Object
with stdio in both directions. For which hosts were actually verified, check
REA's Android guide. Each call uses one worker and the provider's deadlines.
The APK never runs, and no emulator is needed.

## What the results mean

Manifest entries and decompiled text are static observations; they show
neither execution nor policy enforcement. Incoming references are static
relationships recovered from the code, so reflection, dynamic loading and
unresolved calls stay unknown. Keep artifact digests, locations, diagnostics
and any incomplete coverage in what you report.

If the question is about the files inside the APK rather than its code, use
`open_binary` and `inspect_artifact` instead.

---

Part of Mantar Code Guru. mantar.ai, Los Angeles, CA. Optimized workflow and agent skill custom crafted for you by Prompeteer agent. See NOTICES for credits.
