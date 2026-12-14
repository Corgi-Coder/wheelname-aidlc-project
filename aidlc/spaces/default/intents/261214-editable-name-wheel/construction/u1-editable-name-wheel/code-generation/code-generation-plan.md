# Code Generation Plan: u1-editable-name-wheel

## Summary

- Builds: an editable 2-12 name list, re-spin, optional winner removal with returns, saving in the browser, and the pointer moved to the left
- Touches: `index.html` (script, styles, page markup) and `tests/wheel.test.js`; nothing else
- Tests: about 46 in-browser tests (6 blocks × 5-8, plus page-level and speed checks). T1-T16 are kept, rewritten or replaced where their requirement changed

## Ground rules

- Test first (team TDD): for each step pair, write the failing tests in `tests/wheel.test.js`, run the command in `unit-test-instructions.md` and see them fail, then change `index.html` until everything passes.
- Old tests are changed only where the requirement they cover was replaced (`requirements.md`, Replaces line): T1, T2 (fixed 5 names), T7, T8, T15 (one spin), T9 (fixed slices), T3, T14 (top pointer), T16 (nothing stored). T4, T5, T6 and T10-T13 are kept, adapted only to the new API.
- Names only ever reach the page through `textContent` or `value` (NFR4.1, NFR4.2). No library, no module, no build (NFR1).
- The code uses the team style: 2-space indent, single quotes, semicolons, `let`/`const` and arrow functions in new code, `'use strict'` inside the wrapping function, and requirement IDs in comments.

## Steps

### Setup
- [x] **Step 1. Branch.** Create a working branch `editable-name-wheel` for this work (team Way of Working). See Assumptions for its starting point.
- [x] **Step 2. Runner check.** Run the command in `unit-test-instructions.md` on the unchanged code and record `ALL TESTS PASSED (16/16)`. Add a small `withStorageStub(fn)` helper and a `fixedRandom([...])` helper to the test file; neither is a test.

### Roster: pure logic (US1.1-US1.5, US3.1, US3.2; BR1.x, BR4.x)
- [x] **Step 3. Red.** Add these tests and see them fail:
  - R1: starts with Adam…Eric, order 1-5, removal off.
  - R2: add trims, appends, gives the next order; refuses EMPTY, TOO_LONG (21 code points; 20 emoji pass) and TOO_MANY at 12.
  - R3: edit by id keeps id and order; on refusal the entry is unchanged.
  - R4: remove by id; TOO_FEW at 2; repeated names stay separate entries.
  - R5: LOCKED refuses all edits while locked.
  - R6: applySpinResult with removal on and more than 2 entries moves the winner to waiting with the next takenOffSeq.
  - R7: worked examples E1 and E2 (original order) and E3 (10 return, 5 wait, SOME_BACK with counts).
  - R8: BR4.4 (2 left, none waiting) gives TOO_FEW and no change; user removals never touch waiting (BR4.5).
- [x] **Step 4. Green.** Add `createRoster(initial)` to `NameWheel` with the Entry, WaitingEntry and RosterState shapes from `functional-spec.md` §1.1. It returns `{ok}` or `{code, count, left}`.
- [x] **Step 5. Refactor** while green.

### SpinEngine: pure logic (US2.3-US2.6; BR2.1, BR3.1-BR3.3)
- [x] **Step 6. Red.** Rewrite T1, T2 and T3 for n names, and add tests:
  - S1: pickIndex spreads evenly for n = 2, 7 and 12, each within ±2 % of 1/n over 10 000 picks.
  - S2: edge values 0 and 0.999999 give indexes 0 and n−1.
  - S3: the target puts the left pointer (270°) inside slice `index`, at least 5° from both edges, for all n and index (BR2.1 formula).
  - S4: the target is at least current + 5 × 360, starting from any rotation (E5).
  - S5: phases idle → spinning → settling or stopped → spinning; spin requests in spinning or settling are ignored. This replaces T7 and T8.
  - S6: the slice under the pointer at the target equals the index.
  - T4, T5 and T6 are kept.
- [x] **Step 7. Green.** Replace `pickIndex`, `targetRotation`, `indexAtPointer` and `createSpinner` with `createSpinEngine(randomFn)` taking n per spin. Remove the frozen `NAMES` and `SLICE_DEG = 72`.
- [x] **Step 8. Refactor** while green.

### SavedState: storage edge (US4.1-US4.3; BR5.x, NFR4.3, NFR4.4)
- [x] **Step 9. Red.** Add these tests, all using a storage stub:
  - V1: save, then load, round-trips entries, waiting, setting and last winner name.
  - V2: nothing saved gives the defaults with no message.
  - V3: each bad snapshot from `security-design.md` Layer 3 gives the defaults with LOAD_FAILED, and extra keys are ignored.
  - V4: getItem throwing, or the storage getter throwing, gives SAVE_BLOCKED, which wins over LOAD_FAILED.
  - V5: setItem throwing returns SAVE_BLOCKED, and the app keeps working.
  - V6: exactly one key, `nameWheel.v1`, with only the snapshot fields; no entry ids.
  - V7: the snapshot at 12 + 12 names is under 4 KB (NFR3.5).
- [x] **Step 10. Green.** Add `createSavedState(storageGetter)`, which loads through Roster's checks (ADR-004).
- [x] **Step 11. Refactor** while green.

### WheelView: page block (US2.1-US2.4, US2.7; BR2.x, BR3.4, NFR3.x)
- [x] **Step 12. Red.** Rewrite T9, T10, T11 and T14, and add tests:
  - W1: n slices of 360/n degrees in list order, with slice 0 centred at 9 o'clock. This replaces T9.
  - W2: palette colour i for each slice, and neighbours differ for every n from 2 to 12, including last next to first. This adapts T10.
  - W3: the pointer is outside the rotor, at the left, pointing right. This adapts T11.
  - W4: label size is between 12 and 24 px; a 20-character wide name at n = 12 gets "…" on the wheel only.
  - W5: names `<b>Al</b>`, `O"Brien` and `a"]` appear as text; slices carry `data-index` and `slice-<index>`, with no `data-name`.
  - W6: T12 and T13 adapted: the transform is set at once, and the transition is 3000 ms with ease-out.
  - W7: the highlight is set by index after the stop (T14).
- [x] **Step 13. Green.** Rebuild the drawing:
  - `render(state)`, a full redraw.
  - `animateTo(rotation, onDone)` with a single finish on `transitionend` or the 3200 ms fallback.
  - Label fitting with a hidden measuring node (`visibility: hidden`) and a cache.
  - The new palette of 12 colours.
  - The pointer polygon at the left.
  - The wheel gets `role="button"`, `tabindex="0"` and `aria-disabled` while locked.
  - Remove the name-built selector at `index.html:240` and `data-name` at `:189`.
- [x] **Step 14. Refactor** while green.

### ListEditor: page block (US1.1-US1.5, US3.1; frontend-components.md)
- [x] **Step 15. Red.** Add these tests:
  - L1: one row per entry, with a name button and a × button, in list order; the heading shows "Names (n of 2-12)".
  - L2: add by Enter and by the Add button empties the field; a refusal keeps the text and shows the exact message.
  - L3: edit flows. Click shows the field with the text selected. Enter saves. Enter with 21 characters keeps the field open with TOO_LONG. Blur on a refusal cancels and keeps the message. Escape cancels with no message.
  - L4: × removes the row and focus moves to the × now at that position, or to the previous row's ×.
  - L5: the message line text exactly equals the `mockups.md` texts, with SOME_BACK singular and plural.
  - L6: while locked, every control is `disabled`.
  - L7: the tick box toggles removal and saves.
- [x] **Step 16. Green.** Build the list column markup and `ListEditor.render(view)`. It raises the intents from `frontend-components.md`, gets focus restore by entry id and role, and the "!" comes from CSS `::before`.
- [x] **Step 17. Refactor** while green.

### AppController: page wiring, integration (W1-W5; US2.5, US2.6, US3.2, US4.x)
- [x] **Step 18. Red.** Replace T15 and T16, and add tests. All use the storage stub and fixed random numbers; the settling timer is driven with the fallback finish.
  - A1: spin, stop, spin again with no reload, with the result cleared at the start of each spin. This replaces T15.
  - A2: with removal on, the winner leaves 1.5 s after the stop, and the list and wheel redraw.
  - A3: E1b end to end (return in original order, ALL_BACK, winner re-highlighted by entryId).
  - A4: BR4.4 shows TOO_FEW at once, with no settling.
  - A5: a reload simulation (a new mount on the same stub) restores the list, the setting and "Winner: <name>" with no highlight.
  - A6: nothing is saved during spinning or settling; no cookies and no outside URLs. This replaces T16.
  - A7: keyboard: Enter and Space on the focused wheel spin, and focus stays.
  - A8: speed: NFR3.1 and NFR3.2 with a warm-up and the best of 5, under 100 ms; NFR3.2 uses new names each round (cold cache).
- [x] **Step 19. Green.** Write `mount(container, {random, storage})`. It owns the winner, the message, the settling timer and the locked flag, chooses the message per BR5.4, and saves per BR5.1. Update `startPage()`, the page heading and the hint text ("Click the wheel or press Enter on it to spin."), and lay out the two columns with CSS.
- [x] **Step 20. Refactor** while green, then run the whole suite once more.

### Finish
- [x] **Step 21. Security search.** Search `index.html` for `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `eval`, `new Function`, `data-name`, `http`, `fetch`, `XMLHttpRequest`, `import` and `url(`. Expect no hits in app code (NFR4.1, NFR4.2, NFR4.5).
- [x] **Step 22. Docs and traceability.** Write `code-summary.md` and `source-manifest.json` (`index.html`, `tests/wheel.test.js`). Make sure requirement IDs are in the code comments.

There is no build configuration or deployment step: the app has none (NFR1, team Deployment).

## Story traceability

| Stories | Steps |
|---|---|
| US1.1-US1.5 (list editing) | 3-5, 15-17 |
| US2.1-US2.7 (wheel, spin, pointer, keyboard) | 6-8, 12-14, 18-20 |
| US3.1-US3.2 (remove winner, returns) | 3-5, 15-20 |
| US4.1-US4.3 (saving) | 9-11, 18-20 |
| NFR1-NFR5 | 2, 13, 18-21 |

## Assumptions

- Step 1: the team's rule is to branch from `master`. But `master` does not yet have the project rules and `/done-check`; those are on the unmerged branch `policies-and-done-check`. The plan branches `editable-name-wheel` from `policies-and-done-check`, so the rules and `/done-check` travel with this work and reach `master` in the same merge. If you would rather merge `policies-and-done-check` into `master` first, say so and Step 1 branches from `master` instead.

## Testing Contract

```json
{
  "version": 1,
  "methodology": "tdd",
  "source": "team",
  "ordering": "For each requirement or behaviour, write the failing test in `tests/wheel.test.js`, run the suite to see it fail, then implement in `index.html` until it passes, keeping every existing test green.",
  "scope": "classic",
  "test_strategy": "standard",
  "project_type": "brownfield",
  "applicable_notes": [
    {
      "layer": "org",
      "text": "We treat tests as a first-class deliverable in every Bolt. The specific\nmethodology (TDD, BDD, ATDD, or classic test-after) is affirmed at\npractices-discovery and recorded in `team.md` under this heading with explicit\n`Methodology` and `Ordering` fields; Code Generation resolves those fields\nindependently from coverage, tooling, and scope notes.\n\nWhen no posture has been affirmed, our default per scope is:\n- **Methodology**: test-after\n- **Ordering**: implement each applicable testable layer, then write and run\n  that layer's tests.\n- `mvp`, `enterprise`, `feature`, `infra` add an 80% line-coverage\n  floor and CI execution before merge.\n- `bugfix`, `security-patch` add a targeted regression for the specific\n  bug/vulnerability and require the existing suite to remain green.\n- `express` uses the Minimal strategy: requirement-driven unit tests (one per\n  requirement, with a happy-path floor per component); existing tests remain\n  green.\n- `poc`, `refactor`, `workshop`, `classic` add no extra new-test floor and require the\n  existing suite to remain green.\n\nThe active `Test Strategy` still applies in every scope and determines test\nvolume/types. Scope floors are additive; they never reduce or replace the\nselected strategy.\n\nBuild and Test verifies defined coverage floors and affirmed quality targets;\nthey may not be weakened to make a step pass.\n\nAffirm a stricter posture in `team.md` if the team commits to one."
    },
    {
      "layer": "team",
      "text": "We write tests before the code. For every requirement or behaviour, the failing\ntest comes first, then the code that makes it pass. The project's 16 existing\nin-browser tests live in `tests/wheel.test.js` and are run by opening\n`index.html?test` or by the headless Edge command recorded in the prior\nrecord's `unit-test-instructions.md`.\n\n- **Methodology**: tdd\n- **Methodology evidence**: the project owner chose \"tests before the code:\n  write a failing test first, then the code to make it pass\" (interview Q3 = B).\n  This is a deliberate change from the previous piece of work, which was built\n  test-after.\n- **Ordering**: For each requirement or behaviour, write the failing test in\n  `tests/wheel.test.js`, run the suite to see it fail, then implement in\n  `index.html` until it passes, keeping every existing test green.\n- Test volume follows the workflow's Standard test strategy; the classic scope\n  adds no extra coverage floor, and the existing suite must stay green.\n- Tooling: hand-written in-browser runner, no packages, no coverage tool. Pass\n  means `data-status=\"pass\"` and `ALL TESTS PASSED (n/n)` in\n  `<pre id=\"test-results\">`; no results means not verified, never passed.\n- Automated runs use headless Edge; Chrome is checked by a person opening the\n  page by hand.\n- Definition of done: the project's `/done-check` reports PASS, with any\n  by-hand checks done by a person, before the work is merged into `master`.\n  This is a hard rule (see `discovered-rules.md`)."
    }
  ],
  "obligations": {
    "strategy": "standard",
    "strategy_volume": [
      "Five to eight tests per component.",
      "Unit tests plus integration tests for key boundaries.",
      "Add E2E, performance, or security tests when requirements demand them."
    ],
    "scope_floor": [
      "Keep the existing test suite green.",
      "This scope adds no extra new-test floor beyond the selected test strategy."
    ],
    "combination_rule": "Apply every selected-strategy obligation and every scope-floor obligation; neither replaces the other, and a targeted scope regression may add the narrowest necessary test type beyond the strategy default."
  },
  "plan_profile": {
    "methodology": "tdd",
    "runner_step": "Verify the existing test runner/configuration and record the exact unit-scoped command.",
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
      "Verify the existing test runner/configuration and record the exact unit-scoped command.",
      "Data model / database behavior - Red: write the failing tests and record the failing command output.",
      "Data model / database behavior - Green: implement only enough behavior to pass.",
      "Data model / database behavior - Refactor: improve the implementation while tests stay green.",
      "Repository / data access - Red: write the failing tests and record the failing command output.",
      "Repository / data access - Green: implement only enough behavior to pass.",
      "Repository / data access - Refactor: improve the implementation while tests stay green.",
      "Business logic - Red: write the failing tests and record the failing command output.",
      "Business logic - Green: implement only enough behavior to pass.",
      "Business logic - Refactor: improve the implementation while tests stay green.",
      "API / endpoint - Red: write the failing tests and record the failing command output.",
      "API / endpoint - Green: implement only enough behavior to pass.",
      "API / endpoint - Refactor: improve the implementation while tests stay green.",
      "Frontend behavior - Red: write the failing tests and record the failing command output.",
      "Frontend behavior - Green: implement only enough behavior to pass.",
      "Frontend behavior - Refactor: improve the implementation while tests stay green.",
      "Environment/build configuration.",
      "Documentation and traceability."
    ]
  },
  "input_sha256": "sha256:8c0c5f9f6bf36ee7554458471ce7643f381db0803a276f0214bd4b603680b6cc",
  "contract_sha256": "sha256:9faf52ccadcd4b2488b815e29035cb94aa12fc5c1159b7aef6b85164ae3603e4"
}
```
