# Unit Test Instructions: Name Wheel

## Test framework setup and configuration

- No packages to install. Node.js and git are not on this machine, and the app must stay a single `index.html`, so the tests use a small runner written in `tests/wheel.test.js` (about 30 lines: `test`, `assert`, `assertEqual`).
- `index.html` loads `tests/wheel.test.js` only when it is opened with `?test` at the end of its address. A normal open never loads the tests.
- The runner writes one line per test into `<pre id="test-results">`, ends with `ALL TESTS PASSED (16/16)` or `TESTS FAILED (<passed>/<total>)`, and sets `data-status="pass"` or `data-status="fail"` on that element.
- Microsoft Edge (already installed at `C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`) runs the page headlessly and prints the final page, so the results can be read on the command line.

## How to run this work's tests

Run from the workspace root (`C:\Users\Ramage\my-aidlc-project`) in PowerShell, exactly as written:

```powershell
& "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --headless=new --disable-gpu --no-first-run --user-data-dir="$PWD\.edge-test-profile" --virtual-time-budget=10000 --dump-dom ("file:///" + (Resolve-Path .\index.html).Path.Replace('\','/') + "?test") | Out-String
```

- The trailing `| Out-String` is required: Edge is a windowed program, so Windows PowerShell 5.1 otherwise starts it without waiting and prints nothing.

- Pass: the printed page contains `data-status="pass"` and `ALL TESTS PASSED (16/16)`.
- Fail: it contains `data-status="fail"`; the lines starting `FAIL` name the failing tests and why.
- The command is scoped to this work only: it runs exactly the tests in `tests/wheel.test.js` against `index.html`.
- `.edge-test-profile` is a throwaway browser profile folder inside the project so the run does not touch your own Edge profile; it can be deleted at any time.

By hand: open `index.html?test` in any browser (for example type `file:///C:/Users/Ramage/my-aidlc-project/index.html?test` in the address bar) and read the results at the bottom of the page.

## Expected coverage targets

- Minimal strategy: one test per requirement FR1.1-FR5.3 and NFR1, NFR3, NFR4, plus a happy-path test for each component (the logic module and the page), plus edge cases (random value at 0 and just under 1, clicks while spinning, clicks after stopping). 16 tests in all.
- No line-coverage floor applies to the express scope, and there is no coverage tool for in-browser tests without installs; none is reported.
- NFR2 (Chrome, Edge, Firefox) is checked by opening the page by hand in Chrome and Firefox at Build and Test; the automated run covers Edge.

## Mocking and stubbing guidance

- Randomness: the logic takes a random function as a parameter (`createSpinner(randomFn)`, `pickIndex(rand)`, `targetRotation(index, rand)`), so tests pass fixed values (0, 0.5, 0.999999) or a seeded sequence instead of `Math.random`.
- Time: page tests do not wait 3 seconds; they call the wheel's `finish()` directly, which is what `transitionend` triggers in real use.
- DOM: page tests mount a separate wheel into a hidden container with `NameWheel.mount(container)`, so the visible wheel is never spun by a test.
- Storage: T16 compares `document.cookie` and `localStorage.length` before and after a spin; the check is skipped (not failed) if the browser blocks local storage on `file://`.

## Test data management

- The only data are the five fixed names in `NameWheel.NAMES`. Tests read them from there rather than repeating them, except T9, which checks the exact order Adam, Brett, Charlie, Derek, Eric from the requirements.
- Nothing is written to disk or browser storage by the app or the tests (apart from Edge's own throwaway profile folder above).
