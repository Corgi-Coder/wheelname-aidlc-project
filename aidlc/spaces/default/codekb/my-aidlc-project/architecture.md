# Architecture

## Architecture Analysis

### System Overview

Name Wheel is a single static HTML page (`index.html`) with inline CSS and two inline scripts. The first script defines a `NameWheel` module (an immediately invoked function, `index.html:101-278`) that holds pure wheel logic and the SVG drawing and click handling, exports it as `window.NameWheel` (`index.html:279`), and mounts one wheel into `#app` (`index.html:282-290`). The second script loads `tests/wheel.test.js` only when the address ends in `?test` (`index.html:294-306`). There is no server, build, network or storage.

### Architectural Style

Client-only monolith in one file, with a deliberate internal split:

- **Pure logic layer** (no DOM): `pickIndex`, `targetRotation`, `indexAtPointer`, `createSpinner` (`index.html:109-166`). Randomness is injected (`createSpinner(randomFn)`), which keeps the logic deterministic in tests.
- **Page layer** (DOM): SVG builders and `mount` (`index.html:168-265`), which wires the spinner to click, CSS transition and result display.

Evidence: comments `// ---- NameWheel: pure wheel logic (no DOM)` (`index.html:97`) and `// ---- Page: drawing and click handling (DOM)` (`index.html:168`).

### Component Relationships

<!-- Text fallback: Page Bootstrap calls Wheel Controller (mount). Wheel Controller uses NameWheel Logic (createSpinner) and Wheel Renderer (buildWheelSvg), and writes to the DOM (#app, result text). Page Styles style the SVG classes. Test Loader loads the Test Runner and Suite only on ?test; the suite calls NameWheel Logic and Wheel Controller through window.NameWheel. -->

```mermaid
flowchart LR
  boot["Page Bootstrap<br/>startPage"] --> ctrl["Wheel Controller<br/>mount"]
  ctrl --> logic["NameWheel Logic<br/>createSpinner, pickIndex,<br/>targetRotation, indexAtPointer"]
  ctrl --> render["Wheel Renderer<br/>buildWheelSvg, buildSlice"]
  ctrl --> dom[("DOM: app container, SVG, result text")]
  render --> dom
  css["Page Styles"] -.-> dom
  loader["Test Loader<br/>?test only"] --> suite["Test Runner and Suite<br/>tests/wheel.test.js"]
  suite --> logic
  suite --> ctrl
```

### Data Flow

1. Constants are fixed at load: `NAMES`, `SLICE_DEG`, `SPIN_MS`, `EXTRA_TURNS` (`index.html:104-107`), plus drawing constants and `COLORS` (`index.html:169-176`).
2. `mount` builds the SVG from `NAMES`, one slice per name (`index.html:209`).
3. On click, the spinner draws two random numbers: one picks the winning index, one places the pointer inside that slice (`index.html:155-156`). The result `{index, name, rotation}` is the only runtime data.
4. The rotation is applied as a CSS transform with a 3000 ms transition (`index.html:256-257`).
5. On `transitionend` (or a 3200 ms fallback timer), the winner slice is highlighted and the result text is set with `textContent` (`index.html:236-251`, `index.html:259`).

No data leaves the page and nothing is persisted.

### Key Design Decisions

- **Injected randomness**: `createSpinner(randomFn)` and `mount(container, randomFn)` (`index.html:144,220`) allow fixed sequences in tests.
- **Winner decided before the animation**: the rotation is computed to land on a pre-picked slice (`index.html:124-134`), so the result does not depend on animation timing.
- **Pointer outside the rotor**: the pointer polygon is a sibling of the rotating `<g>` so it never moves (`index.html:213-214`).
- **CSS transition with a timer fallback**: `transitionend` is primary; `setTimeout(finish, SPIN_MS + 200)` covers a missed event (`index.html:176,259`). `spinner.finish()` is idempotent, so a double call is harmless (`index.html:160-164`).
- **Classic scripts, no ES modules**: everything is inline or a classic `<script src>`, which keeps the page working from `file://` with no server.
- **Tests opt-in by query string**: `?test` (`index.html:295`) keeps tests out of normal use.

### Improvement Opportunities

Detailed in `code-quality-assessment.md`; architecturally:

- The list of names is a module-level frozen constant (`index.html:104`) read directly by `pickIndex`, `targetRotation`, `indexAtPointer` and `mount`. A changeable list needs the list (and slice angle) passed in or held in state, with the SVG rebuilt when it changes.
- The spinner has no transition back to `idle` (`index.html:143-166`), and the page has no reset of the highlight, classes or rotation (`index.html:240-245`).
- The pointer position is implied (angle 0 = top) in two logic functions and one SVG polygon, not a named constant (`index.html:131-140,214`).

## Interaction Diagrams

### Spin (click to winner)

<!-- Text fallback: The user clicks the SVG. Wheel Controller onClick calls spinner.start(); NameWheel Logic draws two random numbers via pickIndex and targetRotation, moves state idle to spinning and returns {index, name, rotation}. The controller forces a layout, sets the rotor transition and transform, adds is-spinning and starts a 3200 ms fallback timer. The browser animates for 3000 ms and fires transitionend. onTransitionEnd calls finish(); spinner.finish() moves spinning to stopped; the controller finds the winner slice by a data-name selector, adds the winner class, moves it to the end of the rotor, adds has-winner and is-done, and sets "Winner: name" as text. Later clicks: start() returns null and nothing happens. -->

```mermaid
sequenceDiagram
  actor User
  participant Ctrl as Wheel Controller
  participant Logic as NameWheel Logic
  participant Browser as Browser CSS and SVG
  User->>Ctrl: click on wheel SVG
  Ctrl->>Logic: spinner.start()
  Logic->>Logic: pickIndex(randomFn())
  Logic->>Logic: targetRotation(index, randomFn())
  Logic-->>Ctrl: result index, name, rotation (state spinning)
  Ctrl->>Browser: set rotor transition 3000ms and rotate(rotation deg)
  Ctrl->>Ctrl: add is-spinning, start 3200ms fallback timer
  Browser-->>Ctrl: transitionend on rotor transform
  Ctrl->>Logic: spinner.finish()
  Logic-->>Ctrl: result (state stopped)
  Ctrl->>Browser: highlight winner slice, add has-winner and is-done
  Ctrl->>Browser: result text "Winner: name"
  User->>Ctrl: click again
  Ctrl->>Logic: spinner.start()
  Logic-->>Ctrl: null (ignored)
```

### Test run (`index.html?test`)

<!-- Text fallback: The page loads and mounts the visible wheel. The Test Loader sees ?test and appends a script tag for tests/wheel.test.js. The suite registers T1-T16, each page test mounts its own hidden wheel via NameWheel.mount and calls finish() directly, and the runner writes PASS or FAIL lines and data-status into pre#test-results. -->

```mermaid
sequenceDiagram
  participant Page as index.html
  participant Loader as Test Loader
  participant Suite as Test Runner and Suite
  Page->>Page: startPage mounts visible wheel
  Page->>Loader: location.search equals ?test
  Loader->>Suite: append script tests/wheel.test.js
  Suite->>Page: NameWheel.mount(hidden container, fixed randomFn)
  Suite->>Suite: call finish() directly, assert DOM and state
  Suite->>Page: write PASS or FAIL lines and data-status to the test-results pre element
```
