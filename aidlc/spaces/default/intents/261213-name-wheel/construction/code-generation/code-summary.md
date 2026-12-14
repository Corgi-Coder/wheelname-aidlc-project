# Code Summary: Name Wheel

## Files created / modified

| File | What it is |
|------|------------|
| `index.html` | The whole app: inline CSS and JavaScript, an SVG wheel with 5 slices of 72°, a fixed pointer, the spin, the winner highlight and the "Winner: <name>" line. No external URLs. Includes a small hook that loads the tests only when opened as `index.html?test`. |
| `tests/wheel.test.js` | A ~30-line in-page test runner (`test`, `assert`, `assertEqual`) plus tests T1-T16. Thrown exceptions and uncaught page errors count as failures. |
| `.edge-test-profile/` | Throwaway Microsoft Edge profile folder created by the headless test command. Safe to delete; not part of the app. |

The person's existing `.gitattributes` and `.gitignore` were not changed.

## How to use it

- Open `index.html` by double-clicking it. Click the wheel once; it spins for about 3 seconds, highlights the winning slice and shows "Winner: <name>". Reload the page for a new spin.

## Key implementation decisions

- `NameWheel` holds the logic as pure functions (`pickIndex`, `targetRotation`, `indexAtPointer`, `createSpinner`) with the random source passed in, so tests can use fixed values.
- The pointer lands at least 6° inside the winning slice (the requirement asks for 5°; 1° is kept spare for rounding), after 5 full turns.
- The spin is a 3000 ms CSS transition with the curve `cubic-bezier(0.17, 0.67, 0.12, 0.99)` (fast start, gradual stop). It finishes on `transitionend`, with a 3200 ms fallback timer in case that event never fires.
- A small state machine (`idle` -> `spinning` -> `stopped`) ignores clicks during and after the spin. State lives only in page memory, so a reload resets it.
- Bad input (a random value that is not a finite number, an out-of-range slice index, a missing container) throws a clear error. If the wheel cannot be drawn on load, the error is logged and shown in the result line.
- When the spin finishes, the winning slice is drawn on top and the others are dimmed, so the highlight is clearly visible.
- `data-testid` attributes on the wheel, rotor, each slice, the pointer and the result.

## Test coverage summary

- 16 unit tests, one or more per requirement FR1.1-FR5.3 and NFR1, NFR3, NFR4. They include edge cases: random values 0 and 0.999999, clicks while spinning, clicks after stopping, and the spin-time and slice-margin bounds.
- Run headlessly in Microsoft Edge with the command in `unit-test-instructions.md`. Result: `ALL TESTS PASSED (16/16)`, `data-status="pass"`, re-run and confirmed after the build.
- No line-coverage tool is available for in-browser tests without installing anything, and the express scope sets no coverage floor; no coverage figure is reported.

## Tests written but not executed / not automated

- The real 3-second animation ending through the browser's `transitionend` event is not exercised by the tests. They call `finish()` directly so they don't wait in real time; the fallback timer covers the case where the event does not fire. A visual check is left for Build and Test.
- NFR2 (current desktop Chrome and Firefox) and the "names are readable" part of FR1.2 are not automated; only Edge runs the tests. A manual open in Chrome and Firefox is left for Build and Test.

## Deviations from the plan

- The test command in `unit-test-instructions.md` needed `| Out-String` added at the end. Microsoft Edge is a windowed program, so Windows PowerShell 5.1 otherwise starts it without waiting and prints nothing. The command and the tests are otherwise unchanged.
- The spinner also exposes `getState()` and `getResult()` for reading its state, and `mount()` takes an optional random function for tests. Neither is a stored data element.
