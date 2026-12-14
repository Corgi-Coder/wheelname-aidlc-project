# Dependencies

## External Dependencies

None. No package manifest exists, no `<link>`, external `<script src>`, `@import` or `url(...)` is used, and T16 asserts this (`tests/wheel.test.js:310-319`).

Browser built-ins relied on:

| Built-in | Used for | Where |
|---|---|---|
| SVG DOM (`createElementNS`, `setAttribute`) | drawing the wheel | `index.html:178-216` |
| CSS transitions and `transitionend` | the spin animation and its end | `index.html:256-257,249-251,262` |
| `setTimeout` / `clearTimeout` | fallback finish 200 ms after `SPIN_MS` | `index.html:176,239,259` |
| `Math.random` | default random source | `index.html:224` |
| `Element.querySelector` | finding the result element and the winner slice | `index.html:226,240` |
| `getBoundingClientRect` | forcing a layout before the transition starts | `index.html:255` |
| `performance.now`, `getComputedStyle`, `MouseEvent` | test timing and style checks | `tests/wheel.test.js:187,228,251,264` |

No storage API (`localStorage`, `sessionStorage`, cookies, IndexedDB) is used by the app.

## Internal Dependencies

| From | To | Mechanism |
|---|---|---|
| `index.html` Test Loader | `tests/wheel.test.js` | dynamic classic `<script src>` on `?test` (`index.html:296-297`) |
| `tests/wheel.test.js` | `index.html` NameWheel module | global `window.NameWheel` (`index.html:279`, `tests/wheel.test.js:55-56`) |
| `tests/wheel.test.js` | `index.html` DOM contract | `data-testid`, classes, `#test-results` (see `api-documentation.md`) |

Component-level dependencies are in `component-inventory.md`. No circular dependencies.

## Constraints on Adding Dependencies

- Adding any library or framework needs the project owner's yes first (project Forbidden rule).
- The app must remain runnable by double-clicking `index.html` with no network, server, build or install (project Mandated rule), which also rules out ES module imports across files from `file://` in Chromium.
