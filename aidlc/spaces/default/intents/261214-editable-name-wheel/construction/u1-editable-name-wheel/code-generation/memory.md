<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->
- 2026-12-14T04:49:22Z — Step 7 "replace pickIndex, targetRotation, indexAtPointer and createSpinner with createSpinEngine": the three pure helpers stay exported with new n-aware signatures (`pickIndex(rand, n)`, `targetRotation(index, n, current, rand)`, `indexAtPointer(rotation, n)`), because S1-S4 test them directly; `createSpinner` is gone and `createSpinEngine(randomFn)` uses them.
- 2026-12-14T04:49:22Z — Roster adds `outcomeFor(id)` ('keep', 'too-few', 'remove', 'return') so AppController can choose settling or not at the stop (W3 step 5) without changing state; `applySpinResult` is allowed while locked because it runs during settling. `createRoster(initial)` throws on an invalid starting state, which is how SavedState "loads through Roster's checks" (ADR-004).
- 2026-12-14T04:59:10Z — Accessible names "Edit <name>" / "Remove <name>" (interaction-spec) come from visually hidden text inside the buttons rather than `aria-label`, because NFR4.2 says no attribute value may hold a name; both rules are met this way.
- 2026-12-14T04:59:10Z — `mount` takes `storage` as a getter function (or a storage object) to match `createSavedState(storageGetter)` in the plan; `startPage()` passes `() => window.localStorage`. Escape in an edit clears the message, following interaction flow 3 ("the old name, with no message").
- 2026-12-14T04:49:22Z — Test timers: a `fakeTimers()` helper (setTimeout recorded, run on demand) is injected into WheelView and mount, so the 3200 ms fallback and the 1500 ms settling run only when a test says so (unit-test-instructions: "an injected setTimeout replacement").

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->
- 2026-12-14T04:38:44Z — the recorded test command was run unchanged, word for word, but from the Git Bash tool (which calls `powershell -NoProfile -Command '...'`): the PowerShell 5.1 tool strips the inner double quotes when passing the single-quoted script to `powershell.exe` and fails with a parse error. The command text itself was not changed. Baseline on the unchanged code: `ALL TESTS PASSED (16/16)`; still 16/16 after adding `fixedRandom` and `withStorageStub` (Step 2).
- 2026-12-14T04:49:22Z — Red runs recorded: Step 3 `TESTS FAILED (16/24)` (8 R tests, `createRoster is not a function`); Step 6 `TESTS FAILED (18/28)` (10 failures); Step 9 `TESTS FAILED (28/35)` (7 V tests); Step 12 `TESTS FAILED (29/36)` (7 W tests). Each Green brought the suite back to all passing.
- 2026-12-14T04:49:22Z — Old page tests T15 and T16 are replaced only at Step 18, but the old drawing and `NAMES`/`SLICE_DEG` exports go at Steps 7 and 13. To keep them green in between, the old one-spin page wiring stays as private interim code (`createLegacySpinner`, `LEGACY_NAMES`, `LEGACY_SLICE_DEG`, an interim `mount`) on top of the new WheelView, to be deleted at Step 19. At Step 6 T14's two references to removed exports were swapped for test-local equivalents (API only) until T14 itself was replaced by W7 at Step 12.

- 2026-12-14T04:59:10Z — Red runs, continued: Step 15 `TESTS FAILED (36/43)` (7 L tests); Step 18 `TESTS FAILED (41/49)` (8 A tests). The first Green run at Step 19 showed A3 itself was short of random numbers (it spins twice); two numbers were added, no assertion changed. Final: `ALL TESTS PASSED (49/49)`.
- 2026-12-14T04:59:10Z — AC1.4.2 / NFR4.2 coverage was found incomplete when filling traceability: a page-level block in A2 now spins onto, edits and removes `<b>Al</b>`, `O"Brien`, `a"]`, `a\b`, `[x]`. It was written after the code (coverage completion, not Red-first) and passed at once.
- 2026-12-14T04:59:10Z — Step 21 search: one hit, `http` in `SVG_NS = 'http://www.w3.org/2000/svg'` (the SVG namespace name `createElementNS` needs; nothing is fetched; the line existed before this work). Reported in code-summary.md rather than worked around.

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->
- 2026-12-14T04:59:10Z — Label fitting measures one size at a time (up to 13) and cuts one character at a time, as performance-design describes, with a per-view cache; A8 measured a cold 12 x 20-wide-character redraw at about 4-6 ms, so no cleverer search was needed.
- 2026-12-14T04:59:10Z — At spin start the list is only disabled (no rebuild) and the message line is cleared in place (`setMessage`), unless an edit field is open, which needs a rebuild to close.

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
- 2026-12-14T04:59:10Z — Labels read from the hub outwards (BR2.3, mockups.md), so labels on the left half, including the slice under the left pointer, are upside down; the owner should look at this in the by-hand check.
- 2026-12-14T04:59:10Z — While editing one name, clicking another row's name button needs a second click (the blur-save redraws the list under the pointer). Keyboard use is unaffected. Worth a by-hand look.
- 2026-12-14T04:59:10Z — AC2.7.3 (Chrome and Edge the same) and the by-hand checks (keyboard-only run, network off, spin smoothness) are left to Build and Test.
