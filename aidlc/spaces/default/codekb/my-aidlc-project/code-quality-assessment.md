# Code Quality Assessment

## Summary

Small, tidy, well-commented code with a clean logic/page split, injected randomness, input validation and a 16-test suite. Its main limits are the deliberate assumptions of the prior intent (fixed five names, one spin, top pointer, no storage), which the new intent replaces.

## Quick Ratings

| Aspect | Rating | Evidence |
|---|---|---|
| Naming clarity | good | Self-describing names (`pickIndex`, `targetRotation`, `indexAtPointer`, `buildWheelSvg`) |
| Function size | good | Largest function `mount` is 46 lines but split into three inner handlers (`index.html:220-265`); others under 30 |
| Error handling | good | Typed errors on bad input (`index.html:110-112,125-127,145-147,221-223`); start-up failure logged and shown (`index.html:284-289`); missing test file reported as FAIL (`index.html:298-304`) |
| Test presence | good | Every component and prior requirement has a test (T1-T16) |
| Duplication | fair | Top-pointer angle formula repeated in the test helper `pointerAngleFor` (`tests/wheel.test.js:69-71`) and `indexAtPointer` (`index.html:139`); `NAMES.length - 1` clamp repeated (`index.html:119,140`) |
| Dead code | good | None found; no commented-out blocks, no TODO/FIXME/HACK, no linter suppressions |

## Testing

- 16 tests in `tests/wheel.test.js`: T1-T8 logic, T9-T16 page. Tests use fixed random sequences and call `finish()` directly instead of waiting 3 s.
- `sequence()` throws when exhausted (`tests/wheel.test.js:62`), so an unintended second spin fails loudly.
- No coverage tool, no linter, no CI. Tests run by opening `index.html?test` or headless Edge.
- Tests that encode requirements the new intent replaces (may be updated under the project rule because their requirement changes):
  - T1 hard-codes five counters (`tests/wheel.test.js:80`).
  - T2 hard-codes `Adam` / `Eric` / index 4 (`tests/wheel.test.js:91-97`).
  - T7, T8 assert no second spin (`tests/wheel.test.js:151-172`); T15 asserts clicks after the stop change nothing (`tests/wheel.test.js:293-308`).
  - T9 asserts exactly 5 slices, fixed order, 72 degrees each (`tests/wheel.test.js:203-222`).
  - T16 asserts nothing is written to storage (`tests/wheel.test.js:321-335`).
  - T3, T14 and the helper `pointerAngleFor` assume the pointer is at the top (`tests/wheel.test.js:69-71,103-116,285`).
- Tests whose requirements do not change and must keep passing as written: T4, T5, T6, T10-T13 (subject to what the new requirements say about slice colours and pointer position).

## Findings Relevant to the New Intent

### F1. Winner lookup puts the name inside a CSS selector (plain-text rule)

`parts.rotor.querySelector('[data-name="' + result.name + '"]')` (`index.html:240`) concatenates the name into a selector string. With the fixed names this is harmless. With user-typed names it breaks the project rule "treat names typed by a user as plain text, never ... part of a CSS selector": a name containing `"` or `\` makes `querySelector` throw a `SyntaxError` (so `finish` fails and no winner is shown), and other characters can change what the selector matches. Duplicate names would also highlight the first match, not necessarily the winning slice. The winner is already known by index (`result.index`), so an index-based lookup avoids the selector entirely.

Related: `data-testid="slice-<name>"` and `data-name` hold the raw name (`index.html:189`). `setAttribute` stores them safely, but they stop being unique once duplicate names are possible. Labels and the result text use `textContent` (`index.html:197,246`), which is safe.

### F2. Fixed five names and 72-degree slices

- `NAMES` is a frozen module constant (`index.html:104`) read directly by `pickIndex`, `targetRotation`, `indexAtPointer`, `createSpinner` and `buildWheelSvg` (`index.html:118-119,125-126,140,156,209`).
- `SLICE_DEG = 72` is a constant, not derived from the list length (`index.html:105`).
- `COLORS` has exactly five entries indexed by slice (`index.html:174`); a sixth slice gets `fill="undefined"`. Cycling five colours over 6-12 slices can put the same colour next to itself across the wrap (for example 6 slices: slice 5 and slice 0 both get colour 0), so the neighbour-colour rule needs its own design.
- The wedge path uses large-arc flag `0` (`index.html:191-192`); this is correct for slices of 180 degrees or less, which holds for 2-12 names.
- Label size is fixed at 24 px and placed at radius 118 (`index.html:64,172`); at 12 names a slice is 30 degrees wide, so long names may overlap neighbours.
- `targetRotation` uses a 6-degree edge margin (`index.html:129`), which still leaves room at 30-degree slices.

### F3. One-spin state machine with no reset

- `createSpinner` goes `idle -> spinning -> stopped` and `start()` returns `null` unless `idle` (`index.html:143-166`, guard `index.html:154`); there is no reset.
- After a spin the page adds `.winner`, moves the winning slice to the end of the rotor (`index.html:241-242`, which changes slice DOM order), adds `.has-winner` and `.is-done`, and never removes them (`index.html:243-245`). `.is-done` also sets `cursor: default` (`index.html:56`).
- `targetRotation` returns an absolute angle of `5*360 + (360 - pointerAngle)` (`index.html:133`). Applying it again for a second spin would rotate from the current transform to a similar absolute value, which can give little or even backwards movement; a re-spin needs a rotation relative to the current one.
- The fallback timer and listeners are per mount with no teardown (`index.html:259,262-263`); rebuilding the wheel for an edited list would need the old timer cleared.
- User-facing text still says "Reload the page to spin again" (`index.html:92`) and the header says one spin and "stores nothing" (`index.html:2-8`).

### F4. Top-pointer angle math

- Angles are measured clockwise from the top (`index.html:98-100`). `targetRotation` places `pointerAngle` and returns `360 - pointerAngle` (`index.html:131-133`); `indexAtPointer` maps rotation to `(-rotation) mod 360` (`index.html:139`). Both assume the pointer is at angle 0 (top).
- The pointer polygon is fixed at the top: `points: '184,4 216,4 200,42'` (`index.html:214`).
- A left pointer is at 270 degrees clockwise from the top; that offset must be applied consistently in `targetRotation`, `indexAtPointer`, the polygon and the test helper `pointerAngleFor` (`tests/wheel.test.js:69-71`).

### F5. No storage today

The app uses no storage API and T16 asserts it (`tests/wheel.test.js:310-336`). T16 already treats storage that the browser blocks on `file://` as "skipped" (`tests/wheel.test.js:321-323`). How `localStorage` behaves for `file://` pages in current Chrome and Edge (availability and which pages share it) is not shown by this code and should be confirmed during design, along with handling of missing or corrupt saved data.

## Other Observations

- The header comment contains a user-specific absolute path (`index.html:11`).
- `rotor.id = 'wheel-rotor'` is set only for the first mounted wheel (`index.html:207`), so test-mounted wheels do not collide with the page wheel.
- `'?test'` must match exactly (`index.html:295`).
- No linter, formatter, README or CI configuration.
