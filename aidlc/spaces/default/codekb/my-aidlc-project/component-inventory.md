# Component Inventory

Seven components, all inside two files. Headings below are the component names used in `reverse-engineering-timestamp.md`.

### NameWheel Logic

- **Location**: `index.html:97-166`
- **Responsibility**: pure wheel rules with no DOM: pick a winner index (`pickIndex`), compute the rotation that lands the top pointer inside that slice (`targetRotation`), map a rotation back to a slice (`indexAtPointer`), and run the one-spin state machine (`createSpinner`).
- **Depends on**: constants `NAMES`, `SLICE_DEG`, `SPIN_MS`, `EXTRA_TURNS` (`index.html:104-107`); an injected random function.
- **Used by**: Wheel Controller; Test Runner and Suite (T1-T8).
- **New-intent impact**: high (fixed list, 72 degrees, top pointer, no reset).

### Wheel Renderer

- **Location**: `index.html:169-216` (`svgEl`, `pointOnRim`, `buildSlice`, `buildWheelSvg`, drawing constants and `COLORS`)
- **Responsibility**: build the SVG: one coloured wedge and centred label per name, rim, hub and the fixed pointer outside the rotor. Labels are set with `textContent` (`index.html:197`).
- **Depends on**: `NAMES`, `SLICE_DEG`, 5-entry `COLORS` (`index.html:174`), SVG DOM.
- **Used by**: Wheel Controller.
- **New-intent impact**: high (variable slice count and colours, left pointer polygon, label fit for up to 12 names).

### Wheel Controller

- **Location**: `index.html:218-265` (`mount` with inner `finish`, `onTransitionEnd`, `onClick`)
- **Responsibility**: mount a wheel into a container, start the CSS spin on click, finish on `transitionend` or a fallback timer, highlight the winner and write the result text.
- **Depends on**: NameWheel Logic, Wheel Renderer, Page Styles (state classes), browser CSS transitions.
- **Used by**: Page Bootstrap; Test Runner and Suite (T9-T16).
- **New-intent impact**: high (spin again, remove winner, winner lookup selector at `index.html:240`, list editing UI wiring).

### Page Bootstrap

- **Location**: `index.html:281-290` (`startPage`) plus body markup `index.html:91-95`
- **Responsibility**: mount the visible wheel into `#app`; on failure log to the console and show the message in `#result`.
- **Depends on**: Wheel Controller.
- **New-intent impact**: medium (load the saved list before mounting; hint text at `index.html:92` says "Reload the page to spin again").

### Page Styles

- **Location**: `index.html:21-88`
- **Responsibility**: dark theme variables, wheel size 420 px, slice stroke and label outline, winner glow, dimming of non-winners, pointer and result text styles.
- **Depends on**: class names set by Wheel Renderer and Wheel Controller.
- **New-intent impact**: medium (styles for the name editor; `.is-done` cursor rule at `index.html:56`; fixed 24 px label size at `index.html:64`).

### Test Loader

- **Location**: `index.html:292-306` (`loadTestsIfAsked`)
- **Responsibility**: when `location.search === '?test'`, append `tests/wheel.test.js`; on load error write a FAIL block.
- **Depends on**: none.
- **New-intent impact**: low.

### Test Runner and Suite

- **Location**: `tests/wheel.test.js:1-339`
- **Responsibility**: minimal runner (`test`, `assert`, `assertEqual`, `assertThrows`, `runAll`) and 16 tests: T1-T8 logic, T9-T16 page. Page tests mount their own hidden wheel and call `finish()` directly.
- **Depends on**: `window.NameWheel`; the DOM contract in `api-documentation.md`.
- **New-intent impact**: high (T1, T2, T7, T8, T9, T15, T16 encode replaced requirements; `pointerAngleFor` duplicates the top-pointer math).

## Dependency Summary

| Component | Depends on |
|---|---|
| NameWheel Logic | - |
| Wheel Renderer | - (shares constants with NameWheel Logic) |
| Wheel Controller | NameWheel Logic, Wheel Renderer, Page Styles |
| Page Bootstrap | Wheel Controller |
| Page Styles | - |
| Test Loader | - |
| Test Runner and Suite | NameWheel Logic, Wheel Controller |
