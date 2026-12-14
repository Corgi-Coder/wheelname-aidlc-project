# Code Generation Plan: Name Wheel

## Summary

- Builds: a one-page spinning name wheel (Adam, Brett, Charlie, Derek, Eric) that spins once per page load and shows the winner
- Touches: `index.html` (the whole app) and `tests/wheel.test.js` (tests, loaded only when the page is opened with `?test`)
- Tests: 16 unit tests run inside the page by a tiny built-in runner, executed headlessly in Microsoft Edge (nothing to install)

## Context

- Scope: express, zero-Unit work; built from `aidlc/spaces/default/intents/261213-name-wheel/inception/requirements-analysis/requirements.md` (FR1-FR5, NFR1-NFR4). There are no user stories in this scope, so each step maps to the requirement IDs it implements.
- Greenfield: the folder holds no application code. The existing `.gitattributes` and `.gitignore` are left as they are.
- Testing Contract: test-after, Minimal strategy (one test per requirement, plus a happy-path test per component, plus at least two error/edge cases).
- Tooling found on this machine: no Node.js, no git; Microsoft Edge and Google Chrome are installed. So the tests run in the browser itself, and Edge's headless mode runs them from the command line.

## Design

- **One file app (NFR1):** `index.html` holds all HTML, CSS and JavaScript inline. No external URLs, fonts, libraries or network requests.
- **Wheel drawing (FR1):** an inline SVG of 5 equal 72° wedge paths, each a different colour, each with its name as text, inside a `<g id="wheel-rotor">` that rotates. The pointer is a separate SVG triangle at the top, outside the rotor, so it never moves (FR1.3).
- **Logic module (FR3, FR5):** a plain object `NameWheel` exposed on `window` with pure functions:
  - `NAMES` (the fixed list), `SLICE_DEG = 72`, `SPIN_MS = 3000`, `EXTRA_TURNS = 5`
  - `pickIndex(rand)` returns `Math.floor(rand * 5)`, clamped to 0-4
  - `targetRotation(index, rand)` returns a clockwise rotation (degrees) that leaves the pointer inside slice `index`, at least 5° from its edges, after `EXTRA_TURNS` full turns
  - `indexAtPointer(rotationDeg)` returns which slice sits under the top pointer for a given rotation
  - `createSpinner(randomFn)` returns a small state machine with states `idle` -> `spinning` -> `stopped`; `start()` only works from `idle` (FR5.1, FR5.2), `finish()` moves `spinning` -> `stopped`
- **Animation (FR2.2, NFR3):** on click the rotor gets a CSS `transform: rotate(...)` with `transition: transform 3000ms cubic-bezier(0.17, 0.67, 0.12, 0.99)` (fast start, gradual slow-down), applied in the same click handler so it starts at once. On `transitionend` (with a 3.2 s timer as a fallback in case the event does not fire) the page finishes the spin.
- **Result (FR4):** when the spin finishes, the winning wedge gets the class `winner` (thick bright outline and glow), and `#result` text becomes `Winner: <name>`. Before that the result line is empty.
- **One spin per load (FR5, NFR4):** state lives only in page memory; nothing in cookies, local storage or files. A reload starts at `idle` again (FR5.3).
- **Test hook:** only when the address ends in `?test`, the page adds `<script src="tests/wheel.test.js">`, which runs the tests and writes the results into a `<pre id="test-results" data-status="pass|fail">` element. A normal double-click open never loads it.
- **Test automation attributes:** `data-testid` on the wheel (`wheel`), rotor (`wheel-rotor`), each slice (`slice-Adam` ...), pointer (`pointer`) and result (`result`).

## Steps

- [x] Step 1: Project structure and production configuration skeleton: create `index.html` with the page layout (title, wheel area, result line), inline CSS, and an empty inline script. (NFR1, NFR2)
- [x] Step 2: Bootstrap the minimal test runner: in `tests/wheel.test.js`, a ~30-line runner (`test(name, fn)`, `assert`, `assertEqual`) that writes pass/fail lines and a final `ALL TESTS PASSED` / `TESTS FAILED` line plus `data-status` into `#test-results`; add the `?test` hook in `index.html`. Record the exact command in `unit-test-instructions.md`. (test runner)
- [x] Step 3: Business logic - implement `NameWheel` (`NAMES`, `pickIndex`, `targetRotation`, `indexAtPointer`, `createSpinner`). (FR3.1, FR3.2, FR5.1, FR5.2, FR5.3)
- [x] Step 4: Business logic - write and run its tests in `tests/wheel.test.js`: (FR3.1, FR3.2, FR5.1, FR5.2, FR5.3)
  - T1 `pickIndex` gives each name 18-22% of 10,000 picks (FR3.1)
  - T2 `pickIndex` edge values: `rand = 0` gives Adam, `rand = 0.999999` gives Eric, never out of range (FR3.1 edge)
  - T3 `targetRotation` lands inside the chosen slice, at least 5° from both edges, for every name and for `rand` 0, 0.5 and 0.999999 (FR3.2)
  - T4 `targetRotation` includes at least 5 full turns (FR2.2 feel)
  - T5 spinner: `start()` from `idle` returns the winner and moves to `spinning` (happy path)
  - T6 spinner: a second `start()` while `spinning` is refused and the winner does not change (FR5.1)
  - T7 spinner: `start()` after `stopped` is refused (FR5.2)
  - T8 a new spinner starts in `idle`, so a page reload allows exactly one new spin (FR5.3)
- [x] Step 5: Frontend behaviour - implement: draw the SVG wedges and names, the fixed pointer, the click handler, the CSS transition, finish on `transitionend` with the fallback timer, the highlight and the result text. (FR1.1, FR1.2, FR1.3, FR2.1, FR2.2, FR4.1, FR4.2, NFR3, NFR4)
- [x] Step 6: Frontend behaviour - write and run its tests: (FR1.1, FR1.2, FR1.3, FR2.1, FR2.2, FR4.1, FR4.2, NFR1, NFR3, NFR4)
  - T9 the page shows 5 slices in the order Adam, Brett, Charlie, Derek, Eric, each 72° (FR1.1)
  - T10 every pair of neighbouring slices (including Eric next to Adam) has different colours (FR1.2)
  - T11 the pointer is not inside the rotating group (FR1.3)
  - T12 clicking the wheel puts it in `spinning` and sets a rotate transform at once, in the same handler (FR2.1, NFR3)
  - T13 the transition is 2500-3500 ms with a slowing-down curve (FR2.2)
  - T14 no winner text before the stop; after the spin finishes the text is `Winner: <name>`, that name's slice is the one under the pointer, and exactly one slice has the `winner` highlight (FR4.1, FR4.2)
  - T15 clicks during the spin and after it stops change nothing (FR5.1, FR5.2, page level)
  - T16 the page uses no external `src`/`href` URLs and writes nothing to cookies or local storage during a spin (NFR1, NFR4)
  The page-level tests work on a fresh copy of the wheel built by the same code (`NameWheel.mount(container)`), so the visible wheel is not spun by the tests.
- [x] Step 7: Environment/build configuration: none needed (no build step, no dependencies); confirm `index.html` opens by double-click with no network. (NFR1)
- [x] Step 8: Documentation and traceability: short comment header in `index.html` (what it is, how to open it, how to run the tests); write `code-summary.md` and `traceability.json`. (all)

## Not automated

- NFR2 (works in current desktop Chrome, Edge and Firefox): the tests run headlessly in Edge here; a manual open in Chrome and Firefox is listed for Build and Test.

## Testing Contract

```json
{
  "version": 1,
  "methodology": "test-after",
  "source": "org",
  "ordering": "implement each applicable testable layer, then write and run that layer's tests.",
  "scope": "express",
  "test_strategy": "minimal",
  "project_type": "greenfield",
  "applicable_notes": [
    {
      "layer": "org",
      "text": "We treat tests as a first-class deliverable in every Bolt. The specific\nmethodology (TDD, BDD, ATDD, or classic test-after) is affirmed at\npractices-discovery and recorded in `team.md` under this heading with explicit\n`Methodology` and `Ordering` fields; Code Generation resolves those fields\nindependently from coverage, tooling, and scope notes.\n\nWhen no posture has been affirmed, our default per scope is:\n- **Methodology**: test-after\n- **Ordering**: implement each applicable testable layer, then write and run\n  that layer's tests.\n- `mvp`, `enterprise`, `feature`, `infra` add an 80% line-coverage\n  floor and CI execution before merge.\n- `bugfix`, `security-patch` add a targeted regression for the specific\n  bug/vulnerability and require the existing suite to remain green.\n- `express` uses the Minimal strategy: requirement-driven unit tests (one per\n  requirement, with a happy-path floor per component); existing tests remain\n  green.\n- `poc`, `refactor`, `workshop`, `classic` add no extra new-test floor and require the\n  existing suite to remain green.\n\nThe active `Test Strategy` still applies in every scope and determines test\nvolume/types. Scope floors are additive; they never reduce or replace the\nselected strategy.\n\nBuild and Test verifies defined coverage floors and affirmed quality targets;\nthey may not be weakened to make a step pass.\n\nAffirm a stricter posture in `team.md` if the team commits to one."
    }
  ],
  "obligations": {
    "strategy": "minimal",
    "strategy_volume": [
      "One verifiable test per requirement at the narrowest effective level.",
      "At least one happy-path unit test per component.",
      "Unit tests are the default; a bugfix/security scope floor may require an integration or E2E regression when that is the narrowest level that reproduces the defect."
    ],
    "scope_floor": [
      "Keep the existing test suite green.",
      "This scope adds no extra new-test floor beyond the selected test strategy."
    ],
    "combination_rule": "Apply every selected-strategy obligation and every scope-floor obligation; neither replaces the other, and a targeted scope regression may add the narrowest necessary test type beyond the strategy default."
  },
  "plan_profile": {
    "methodology": "test-after",
    "runner_step": "Bootstrap the minimal test runner/configuration and record the exact unit-scoped command.",
    "runner_ready_before_first_test": true,
    "testable_layers": [
      "Data model / database behavior",
      "Repository / data access",
      "Business logic",
      "API / endpoint",
      "Frontend behavior"
    ],
    "steps": [
      "Project structure and production configuration skeleton.",
      "Bootstrap the minimal test runner/configuration and record the exact unit-scoped command.",
      "Data model / database behavior - implement.",
      "Data model / database behavior - write and run its tests after implementation.",
      "Repository / data access - implement.",
      "Repository / data access - write and run its tests after implementation.",
      "Business logic - implement.",
      "Business logic - write and run its tests after implementation.",
      "API / endpoint - implement.",
      "API / endpoint - write and run its tests after implementation.",
      "Frontend behavior - implement.",
      "Frontend behavior - write and run its tests after implementation.",
      "Environment/build configuration.",
      "Documentation and traceability."
    ]
  },
  "input_sha256": "sha256:ce2f02ea46044b6608f869d46a335f95f0cb02f9f57ff69f9bb9eec3eaffe578",
  "contract_sha256": "sha256:84a5a3e61887c7d1c1b47e52b3e4f07013bf47372f8d52d0a6cb13a845efc046"
}
```
