# Code Summary: u1-editable-name-wheel

Branch: `editable-name-wheel`, made from `policies-and-done-check` (plan Step 1). Nothing was committed, merged or pushed.

Final result of the recorded test command (`unit-test-instructions.md`): `ALL TESTS PASSED (49/49)`.

## Files created or modified

| File | Change |
|---|---|
| `index.html` | Modified. The script is rebuilt as six commented blocks inside the existing `NameWheel` wrapping function: Roster, SpinEngine, SavedState, WheelView, ListEditor and AppController. The styles gain the list column, focus rings, the disabled state and the two-column layout. The hint now reads "Click the wheel or press Enter on it to spin.", and the header comment describes the new behaviour. |
| `tests/wheel.test.js` | Modified. It has 49 tests (R1-R8, T1-T6, S1-S6, V1-V7, W1-W7, L1-L7, A1-A8) plus the helpers `fixedRandom`, `withStorageStub`, `fakeTimers`, `inHiddenBox`, `withWheelView`, `withEditor` and `withApp`. The test runner itself is unchanged. |

No other file was created, changed or deleted. The two files are listed in `source-manifest.json`.

## What was built

- **Roster** (`createRoster(initial)`) holds the 2-12 entries, each with a session id and an `order`, plus the waiting entries and the "remove the winner" setting.
  - Every change returns `{ ok }` or `{ ok: false, code }`.
  - Names are trimmed and counted in code points (BR1.1).
  - `outcomeFor(id)` tells AppController whether a stop will keep, remove, return or refuse (TOO_FEW) without changing anything.
  - `applySpinResult(id)` then applies the result. Returned entries come back earliest `takenOffSeq` first, as many as fit, and are inserted by `order` (BR4.3, FD-Q1).
  - `createRoster` throws on an invalid starting state. This is how saved data is checked through Roster's own rules (ADR-004).
- **SpinEngine**:
  - `pickIndex(rand, n)`, `targetRotation(index, n, current, rand)` and `indexAtPointer(rotation, n)` follow BR2.1-BR3.3 for the left pointer at 270°.
  - The target is the smallest angle at least 5 turns past the current rotation, at least 6° inside the slice.
  - `createSpinEngine(randomFn)` runs the phases idle → spinning → settling or stopped, and keeps the rotation between spins.
- **SavedState** (`createSavedState(storageGetter)`) keeps one key, `nameWheel.v1`, holding only the snapshot fields; entry ids are never saved.
  - Load checks the size (5 000 000 characters), the JSON, the version and the field types, then builds the Roster from the checked copy.
  - Any fault gives the defaults with LOAD_FAILED.
  - A read, write or getter that throws gives SAVE_BLOCKED, and the app carries on in memory.
- **WheelView** (`createWheelView({ onSpin, timers })`):
  - It draws n slices from the 12-colour palette, with the pointer triangle fixed at the left outside the rotor.
  - The wheel is `role="button"` with `tabindex="0"`, and `aria-disabled` while locked. Enter or Space spins, and Space does not scroll.
  - Labels run from the hub outwards and are fitted per BR2.3 with one hidden, reused measuring node and a cache by (slice count, name). A label that does not fit is cut with "…" on the wheel only.
  - `animateTo` finishes once, on `transitionend` or the 3200 ms fallback. Slices are found by index (`data-index`, `data-testid="slice-<index>"`).
- **ListEditor** (`createListEditor(handlers)`):
  - It builds the heading "Names (n of 2-12)", the rows (a name button and a × button), the add form, the tick box and the message line (`role="status"`).
  - It raises the intents from `frontend-components.md` and restores focus by entry id and role.
  - The "!" before a message comes from CSS `::before`, so the text equals the `mockups.md` wording exactly (`messageText`).
- **AppController** (`mount(container, { random, storage, timers })`):
  - It loads the saved state and draws both views; after a reload, the last winner shows as text only.
  - It routes the intents, runs the spin sequence including the 1.5 s settling, and saves after each successful change and once after each finished spin, never during spinning or settling.
  - A failed save shows SAVE_BLOCKED over any other message.
  - `startPage()` mounts with this page's `localStorage`.

## Key implementation decisions

- **Names are plain text.** Names reach the page only through `textContent` and input `value`. No attribute holds a name: the accessible names "Edit <name>" and "Remove <name>" come from visually hidden text inside the buttons, not from `aria-label`, to honour NFR4.2's "no attribute value holds a name". The old name-built selector and `data-name` are gone.
- **Injected dependencies.** Randomness, storage and timers are all injected. The tests use `fixedRandom`, a storage stub and fake timers, so they never read or write the real saved list and never wait for real time.
- **Spin start does no redraw.** At spin start the list controls are only disabled, not rebuilt, and no label is measured (NFR3.1). The full redraw happens only after the stop (NFR3.4).
- **New syntax only in new code.** `let`/`const` and arrow functions are used in new code. The file is still a classic script with `'use strict'` in each wrapping function: no modules, no libraries, no build step.

## Test coverage summary

| Block | Tests | What they cover |
|---|---|---|
| Roster | R1-R8 | defaults, add/edit/remove rules and codes, the lock, winner removal, worked examples E1, E1b, E2, E3 and E4, BR4.4, BR4.5 |
| SpinEngine | T1-T6, S1-S6 | even picks (n = 2, 5, 7, 12), edge values, the BR2.1 formula for every n and index, at least 5 turns from any start (E5), phases, the stop under the pointer over 200 spins |
| SavedState | V1-V7 | round trip, nothing saved, 29 kinds of bad snapshot, blocked read or getter, blocked write, one key with only snapshot fields, size 2056 bytes at 12 + 12 names |
| WheelView | W1-W7 | slice geometry for n = 2-12, palette and WCAG contrast, left pointer, label fitting and "…", unusual names as text, a 3000 ms ease-out with one finish and the fallback, highlight by index |
| ListEditor | L1-L7 | rows and labels, add by Enter and button, the edit flows (Enter, refused Enter, Escape, blur save, blur cancel), × focus rules, exact message wording, disabled while locked, the tick box saving |
| AppController | A1-A8 | spin again with clearing, removal after 1.5 s, unusual names won, edited and removed, E1b end to end, TOO_FEW at once, reload and start-up messages, save timing and SAVE_BLOCKED, keyboard spin, speed |

Measured speed (A8, best of 5 after a warm-up, 12 names of 20 wide characters): spin start 0.4 ms, end-to-end edit 1.0 ms, cold-cache full redraw 4.3 ms (worst 6.1 ms), all under the 100 ms targets.

The old tests were handled as the plan says:
- T1, T2 and T3 were rewritten for n names.
- T4, T5 and T6 were kept, adapted to the new API.
- T7 and T8 were replaced by S5, T9 by W1, T14 by W7, T15 by A1 and T16 by A6.
- T10, T11, T12 and T13 were adapted into W2, W3 and W6.

Every acceptance criterion and NFR row in `traceability.json` is `OK`.

## Tests written but not executed in this stage, and by-hand checks

- **AC2.7.3 (Chrome and Edge behave the same).** The automated runs use headless Edge only. Chrome is checked by a person opening `index.html` and `index.html?test` by hand (team Testing Posture). It is left to Build and Test.
- **The rest of the by-hand checks** (accessibility checklist A4-A6, AC2.7.1): a person does a full keyboard-only run with Tab order and visible focus rings, opens the page with the network off, and looks at the spin to confirm NFR3.4 smoothness.
- There is no CI configuration in this repository, so nothing is left to CI.

## Deviations from the plan

- **How the test command was run.** The recorded test command was run word for word, but through the Git Bash tool. The PowerShell 5.1 tool strips the inner double quotes when it hands the single-quoted script to `powershell.exe`, and then fails with a parse error before any test runs.
- **Interim code between Steps 7 and 19.** The plan removes the old `NAMES`/`SLICE_DEG` exports at Step 7 and the old drawing at Step 13, but replaces the old page tests T15 and T16 only at Step 18. To keep those tests green in between, the old one-spin page wiring stayed as private interim code until Step 19 deleted it. At Step 6, T14's two references to removed exports were swapped for test-local equivalents until W7 replaced T14 at Step 12. None of this interim code remains.
- **A3 test data.** A3 was first written with two random numbers, but it spins twice. The Green run showed the numbers running out, so two more numbers were added. No assertion was changed.
- **Coverage added after the code (AC1.4.2, NFR4.2).** A2 gained a page-level block that spins onto each unusual name (`<b>Al</b>`, `O"Brien`, `a"]`, `a\b`, `[x]`), then edits and removes them. It was written after the code it checks, to complete coverage, and it passed at once.
- **One Step 21 search hit.** The search over `index.html` found one hit: `http` on the line `const SVG_NS = 'http://www.w3.org/2000/svg'`. That is the SVG namespace name `createElementNS` needs to make SVG elements; nothing is fetched from it, and the same line was in the code before this work. Every other banned term (`innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `eval`, `new Function`, `data-name`, `fetch`, `XMLHttpRequest`, `import`, `url(`) has no hits, and every `setTimeout` takes a function.

## Notes for review

- **Upside-down labels on the left.** Labels read from the hub outwards, as BR2.3 and `mockups.md` say. A label on the left half of the wheel is therefore upside down, and that includes the slice that stops under the left pointer. The winner's name is also shown upright in the result line. A person should look at this in the by-hand check.
- **Clicking another name while editing.** While one name is being edited, clicking another row's name button saves or cancels the first edit and redraws the list, so the click lands on a rebuilt button and the second name needs a second click to open. Keyboard use (Tab, Enter) is not affected.

## How to run

- Open `index.html` by double-clicking it.
- Tests: open `index.html?test`, or run the command in `unit-test-instructions.md` from the project root.
