# Code Structure

## Repository Layout (project-owned files only)

```text
./
├── index.html            # the whole app: markup, inline CSS, inline JS (309 lines)
├── tests/
│   └── wheel.test.js     # in-browser test runner and tests T1-T16 (339 lines)
├── .gitignore            # lines 32-34 are the project's own (browser test profiles)
└── .gitattributes        # AI-DLC managed block only
```

AI-DLC's own folders (`.claude/`, `aidlc/`) and the git-ignored browser profiles (`.edge-test-profile/`, `.chrome-test-profile/`) are not part of the application.

## File Classification

| File / region | Lines | Category | Notes |
|---|---|---|---|
| `index.html` header comment | 2-15 | Documentation | How to open, how to run tests |
| `index.html` `<style>` | 21-88 | Static/Asset | CSS variables, wheel, slice, highlight, pointer, result styles |
| `index.html` body markup | 91-95 | Static/Asset | `h1`, hint text, `main#app`, `p#result` |
| `index.html` NameWheel logic | 97-166 | Service/UseCase | Pure logic, no DOM |
| `index.html` NameWheel page layer | 168-265 | Controller/Handler + Utility | SVG builders, `mount` with click/transition handling |
| `index.html` public API | 267-279 | Configuration (export) | `window.NameWheel` |
| `index.html` `startPage` | 281-290 | Configuration (bootstrap) | Mounts the visible wheel, shows errors |
| `index.html` `loadTestsIfAsked` | 292-306 | Configuration (test hook) | Loads tests on `?test` |
| `tests/wheel.test.js` runner | 9-52 | Test (infrastructure) | `test`, `assert`, `assertEqual`, `runAll` |
| `tests/wheel.test.js` helpers | 54-76, 175-201 | Test (fixtures) | `sequence`, `pointerAngleFor`, `withFreshWheel`, `click`, etc. |
| `tests/wheel.test.js` T1-T8 | 78-172 | Test (unit, logic) | |
| `tests/wheel.test.js` T9-T16 | 174-336 | Test (DOM/page) | |

There are no Model, Repository, Middleware or Migration files.

## Internal Function Map (`index.html`)

| Symbol | Line | Calls |
|---|---|---|
| `requireUnitNumber` | 109 | - |
| `pickIndex` | 116 | `requireUnitNumber`, `NAMES` |
| `targetRotation` | 124 | `requireUnitNumber`, `NAMES`, `SLICE_DEG`, `EXTRA_TURNS` |
| `indexAtPointer` | 137 | `requireUnitNumber`, `NAMES`, `SLICE_DEG` |
| `createSpinner` | 144 | `pickIndex`, `targetRotation`, `NAMES` |
| `svgEl` | 178 | DOM `createElementNS`, `setAttribute` |
| `pointOnRim` | 183 | `CENTER` |
| `buildSlice` | 187 | `svgEl`, `pointOnRim`, `SLICE_DEG`, `COLORS` |
| `buildWheelSvg` | 201 | `svgEl`, `buildSlice`, `NAMES` |
| `mount` | 220 | `createSpinner`, `buildWheelSvg`; inner `finish`, `onTransitionEnd`, `onClick` |
| `startPage` | 282 | `NameWheel.mount` |
| `loadTestsIfAsked` | 294 | DOM script insertion |

No file imports another through a module system; the only cross-file link is the dynamic `<script src="tests/wheel.test.js">` (`index.html:296-297`) and the global `window.NameWheel` (`index.html:279`) that the tests read (`tests/wheel.test.js:55`). No circular references.

## Code Patterns

- **Revealing module (IIFE)** returning a frozen-ish public object (`index.html:101-278`).
- **ES5 style**: `var`, function expressions, `'use strict'` inside each IIFE (`index.html:102`, `tests/wheel.test.js:7`); no `let`/`const`, arrow functions, classes or modules.
- **Input validation with typed errors**: `TypeError` / `RangeError` thrown on bad input (`index.html:110-112,125-127,145-147,221-223`).
- **State machine as closure**: `createSpinner` keeps `state` and `result` private (`index.html:148-165`).
- **Test ids**: `data-testid` attributes on key elements (see `api-documentation.md`).
- **Requirement IDs in comments** tie code to the prior intent (for example `FR5.1, FR5.2` at `index.html:154,254`).

## Naming

camelCase functions and variables, UPPER_SNAKE constants, kebab-case CSS classes and test ids. Consistent throughout.
