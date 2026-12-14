# Unit Test Instructions: u1-editable-name-wheel

## Framework

- The project's own hand-written in-browser runner in `tests/wheel.test.js`. It is loaded only when `index.html` is opened with `?test`.
- There are no packages, no configuration file and no coverage tool (`team.md` Testing Posture).
- A run passes only when `<pre id="test-results">` has `data-status="pass"` and `ALL TESTS PASSED (n/n)`. No results means NOT VERIFIED, never passed.

## Run this Unit's tests

Run from the workspace root (`C:\Users\Ramage\my-aidlc-project`), in PowerShell:

```powershell
powershell -NoProfile -Command '$p = (Resolve-Path .\index.html).Path.Replace("\","/"); $o = & "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --headless=new --disable-gpu --no-first-run --user-data-dir="$PWD\.edge-test-profile" --virtual-time-budget=10000 --dump-dom ("file:///" + $p + "?test") | Out-String; if ($o -match "data-status=.pass." -and $o -match "ALL TESTS PASSED") { Write-Output ([regex]::Match($o, "ALL TESTS PASSED \(\d+/\d+\)").Value); exit 0 } else { Write-Output $o; exit 1 }'
```

This is the recorded verification command. The whole suite belongs to this one Unit, so the command is already scoped to this Unit. It exits 0 and prints `ALL TESTS PASSED (n/n)` on success, and exits 1 and prints the page otherwise. During a TDD Red step, read the FAIL lines from that output.

By hand in Chrome: open `index.html?test` and read the results box.

## Expected coverage

- Standard strategy: 5-8 tests for each of Roster, SpinEngine, SavedState, WheelView, ListEditor and AppController, plus the integration and speed tests (A1-A8).
- Every acceptance criterion mapped to this Unit is covered by at least one test, except AC2.7.3 (Chrome and Edge behave the same), which is a by-hand check in Build and Test.
- The classic scope sets no line-coverage floor, and there is no coverage tool.

## Stubs and test data

- **Randomness**: `fixedRandom([a, b, ...])` returns the listed numbers in turn, for `createSpinEngine` and `mount`.
- **Storage**: `withStorageStub(fn)` passes a `Map`-backed object with `getItem`, `setItem` and `removeItem`. Variants throw on read, on write, or from the getter. The real `localStorage` is never touched by tests, so the owner's saved list is safe.
- **Time**: the spin end is driven by calling the mount's `finish()`, as T14 does today. Settling uses an injected `setTimeout` replacement so the 1.5 s step runs at once.
- **Names**: the defaults are Adam…Eric. The hostile names are `<b>Al</b>`, `O"Brien` and `a"]`. The longest is 20 × `W`, and 20 emoji test code-point counting.
- Each page test mounts into a fresh container that is removed after the test.
