# API Documentation

The app exposes no HTTP, network or storage API. Its surfaces are an in-page JavaScript object, one URL switch, and DOM hooks used by the tests.

## 1. JavaScript API: `window.NameWheel`

Defined at `index.html:267-277`, published at `index.html:279`.

### Constants

| Name | Value | Line |
|---|---|---|
| `NAMES` | frozen array `['Adam', 'Brett', 'Charlie', 'Derek', 'Eric']` | 104 |
| `SLICE_DEG` | `72` | 105 |
| `SPIN_MS` | `3000` | 106 |
| `EXTRA_TURNS` | `5` | 107 |

### Functions

| Signature | Returns | Errors | Line |
|---|---|---|---|
| `pickIndex(rand: number)` | winning index `floor(rand * NAMES.length)`, clamped to `0..NAMES.length-1` | `TypeError` if `rand` is not a finite number | 116-120 |
| `targetRotation(index: integer, rand: number)` | clockwise rotation in degrees: `EXTRA_TURNS*360 + (360 - pointerAngle)`, where `pointerAngle` lies in slice `index` at least 6 degrees from each edge | `RangeError` for a bad index; `TypeError` for a bad `rand` | 124-134 |
| `indexAtPointer(rotationDeg: number)` | index of the slice under the top pointer for that rotation | `TypeError` for a non-finite value | 137-141 |
| `createSpinner(randomFn: () => number)` | spinner object (below) | `TypeError` if `randomFn` is not a function | 144-166 |
| `mount(container: Element, randomFn?: () => number)` | `{ svg, rotor, resultEl, spinner, finish }` | `TypeError` if `container` is not an element | 220-265 |

### Spinner object (from `createSpinner`)

| Method | Behaviour |
|---|---|
| `getState()` | `'idle'`, `'spinning'` or `'stopped'` |
| `getResult()` | `null` before the first start, then `{ index, name, rotation }` |
| `start()` | from `idle`: draws two random numbers, stores the result, moves to `spinning`, returns the result. Otherwise returns `null` and draws nothing (`index.html:154`) |
| `finish()` | from `spinning`: moves to `stopped`, returns the result. Otherwise returns `null` |

There is no transition from `stopped` back to `idle`.

### Mounted wheel object (from `mount`)

| Member | Meaning |
|---|---|
| `svg` | the `<svg class="wheel">` element; listens for `click` |
| `rotor` | the rotating `<g class="wheel-rotor">`; listens for `transitionend` |
| `resultEl` | the `[data-testid="result"]` element in the container (created if missing, `index.html:226-232`) |
| `spinner` | the spinner above |
| `finish()` | ends the spin now: highlights the winner, sets "Winner: <name>"; returns the result or `null` |

## 2. URL Switch

| Query | Effect | Line |
|---|---|---|
| exactly `?test` | appends `<script src="tests/wheel.test.js">`; on load error shows a FAIL block | `index.html:294-306` |

Any other query string (for example `?test=1`) does not load the tests.

## 3. DOM Contract (selectors used by tests and styles)

| Hook | Element | Set at |
|---|---|---|
| `#app` | `<main>` wheel container | `index.html:93` |
| `#result`, `[data-testid="result"]` | result paragraph, `aria-live="polite"` | `index.html:94` |
| `[data-testid="wheel"]`, `.wheel` | SVG root, `role="img"` | `index.html:202-205` |
| `[data-testid="wheel-rotor"]`, `.wheel-rotor`, `#wheel-rotor` (first wheel only) | rotating group | `index.html:206-207` |
| `[data-testid="slice-<name>"]`, `[data-name="<name>"]`, `.slice` | one `<g>` per name | `index.html:189` |
| `[data-testid="pointer"]`, `.pointer` | fixed triangle, points `184,4 216,4 200,42` | `index.html:214` |
| State classes `.is-spinning`, `.is-done` (on SVG), `.has-winner` (on rotor), `.winner` (on slice) | | `index.html:240-245,258` |
| `#test-results` with `data-status` `pass` or `fail` | test output | `tests/wheel.test.js:10-14,51` |

Note: the `slice-<name>` and `data-name` values carry the raw name; `setAttribute` stores them safely, but the lookup at `index.html:240` places the name inside a CSS selector string (see `code-quality-assessment.md`).

## Authentication, Rate Limits, Middleware

None.
