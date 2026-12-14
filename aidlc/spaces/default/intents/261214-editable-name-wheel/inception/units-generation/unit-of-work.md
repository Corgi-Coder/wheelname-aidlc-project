# Units of Work: Editable Name Wheel

The person chose one Unit for the whole change [UG-Q1], and approved that plan. The reasons:
- all six building blocks (`components.md`) live in the one `index.html`, with their tests in `tests/wheel.test.js` (ADR-005)
- one person builds it, so separate Units would only repeat the design and build steps and clash in the same file

| Unit ID | Directory | Kind | Complexity | Deployment model |
|---|---|---|---|---|
| U1 | u1-editable-name-wheel | ui | L | embedded: the same single `index.html`, opened from disk; released by merging into `master` after `/done-check` PASS |

## U1: u1-editable-name-wheel

**Description**: The whole change. It covers an editable list of 2-12 names, spinning again without a reload, removing the winner with returns, saving in the browser, and the left-hand pointer. It is delivered as the six blocks from Domain Design inside `index.html`, plus updated and new tests.

**Kind**: `ui`. It is a frontend surface; its pure rule blocks are internal sections, not a separately reused library.

**Boundaries**
- In: everything in `index.html` and `tests/wheel.test.js`.
- Out: hosting, logins, multiple lists, mobile layout, Firefox (`requirements.md`, Out of Scope). No new files other than test changes, and no libraries.

**Responsibilities (what it builds)**

| Block | Builds |
|---|---|
| Roster | entries, name rules, 2-12 limits, the remove-the-winner setting, the waiting pool, removal and return of winners, reason codes, the locked refusal |
| SpinEngine | fair pick for n slices, the left-pointer angle constant, the target rotation from the current rotation, index under the pointer, the spin states idle / spinning / settling / stopped |
| SavedState | the versioned snapshot in `localStorage`; load with validation and defaults; LOAD_FAILED and SAVE_BLOCKED |
| WheelView | the SVG wheel with n slices, the 12-colour palette, label fitting, the left pointer, highlight by position, animation and completion, the focusable wheel button (`mockups.md` Screens 1-4) |
| ListEditor | the list column: the "Names (n of 2-12)" heading, rows with in-place edit and the × button, the add form, the tick box, the message line with the fixed wording, focus rules, disabled state (`mockups.md` Screens 1, 2, 5, 6, 7; `interaction-spec.md`) |
| AppController | start-up and load; routing intents; the spin sequence including the 1.5 s settling; saving; the result line, including the last winner after a reload (Screen 7); the new hint text; the two-column page layout |

Every screen, control and message in `mockups.md` and `interaction-spec.md` is built by U1.

**Implementation notes and constraints**
- Tests are written first (team Testing Posture: tdd). For each behaviour, a failing test goes in `tests/wheel.test.js`, then the code in `index.html`.
- Tests encoding replaced requirements are changed only because those requirements changed: T1, T2, T7, T8, T9, T15, T16, T3/T14 and `pointerAngleFor`.
- Classic scripts, 2-space indent, single quotes, semicolons; `let`/`const` and arrow functions are allowed in new code; requirement IDs in comments.
- Names only through `textContent` or `value`. No selector is built from a name. The `data-name` lookup at `index.html:240` is removed.
- Open points that Functional Design for U1 must settle, carried from earlier reviews:
  - the return-position rule and the pool limit (R-02 of User Stories; R-04 of Domain Design)
  - the owners of runtime state and the SpinResult fields (R-01 and R-02 of Domain Design)
  - the settling case for "needs at least 2 names" and the label fallback below 12 px (R-01 and R-02 of Refined Mockups)
- Done when `/done-check` reports PASS, with Chrome checked by hand (project rule).

**Likely repos**: this one repository (`index.html`, `tests/wheel.test.js`). No other repo is recorded for this work.

## Sources

- `components.md`, `decisions.md` (ADR-001 to ADR-005)
- `requirements.md`, `stories.md`, `mockups.md`, `interaction-spec.md`
- `team.md`, `project.md` rules
- This stage's question [UG-Q1] and the approved plan
