# Functional Specification: u1-editable-name-wheel

**Unit**: U1 `u1-editable-name-wheel` (kind `ui`). It implements all stories in `stories.md`: US1.1-US1.5, US2.1-US2.7, US3.1-US3.2 and US4.1-US4.3.

This is the source of truth for this Unit's workflows, state machines and rules. The Unit is a `ui` Unit, so there is no separate `entities.md` or `rules.md`: the data shapes and the numbered rules (BR) are in this file. Screen components are in `frontend-components.md`.

Decisions from this stage's questions, in `functional-design-questions.md`. The tags [FD-Q1] to [FD-Q4] point there:
- **[FD-Q1]** Returning names go back in their original order.
- **[FD-Q2]** There is no limit on the number of waiting names.
- **[FD-Q3]** A label that does not fit is shortened with "…" on the wheel only.
- **[FD-Q4]** The "needs at least 2" case has no pause.

This stage also settles the open points carried from earlier reviews, listed in `unit-of-work.md` under Implementation notes. They are listed again in the last section.

## 1. Data

### 1.1 Shapes

| Shape | Owner (block) | Fields | Notes |
|---|---|---|---|
| Entry | Roster | `id` (session counter, never shown or saved), `name` (text, 1-20 chars after trimming), `order` (whole number ≥ 1, unique among entries and waiting entries) | `order` is the entry's place in the order the list was built [FD-Q1] |
| WaitingEntry | Roster | `name`, `order` (kept from its Entry), `takenOffSeq` (whole number, rises by one per removal) | there is no limit on how many [FD-Q2] |
| RosterState | Roster | `entries` (2-12, always sorted by `order`), `waiting` (any number), `removeWinner` (true/false, default false), `locked` (true/false), `nextOrder`, `nextTakenOffSeq` | `locked` is set by AppController |
| SpinState | SpinEngine | `phase` (`idle`, `spinning`, `settling` or `stopped`), `rotation` (degrees, current angle of the wheel) | the rotation is kept between spins |
| SpinResult | SpinEngine | `index` (0..n−1), `rotation` (target) | only what SpinEngine can know; AppController adds the entry |
| Winner | AppController | `entryId`, `name` | the last winner; only `name` is saved |
| Message | AppController | `code` (see §4), `count` and `left` (numbers, only for SOME_BACK) | at most one at a time |
| SavedSnapshot | SavedState | `version` (1), `entries` [{`name`, `order`}], `waiting` [{`name`, `order`, `takenOffSeq`}], `removeWinner`, `lastWinnerName` (text or null) | one storage key: `nameWheel.v1` |

### 1.2 Entity relationships (derived view)

<!-- Text fallback: RosterState holds 2 to 12 Entry items and 0 or more WaitingEntry items. A WaitingEntry was an Entry and keeps its order. SpinResult points by index to one Entry in the list at spin time. Winner names one Entry by id. SavedSnapshot copies the entries, waiting entries, setting and the winner's name. -->

```mermaid
erDiagram
  RosterState ||--|{ Entry : "holds 2-12"
  RosterState ||--o{ WaitingEntry : "holds 0..n"
  Entry ||--o| WaitingEntry : "becomes when taken off"
  SpinResult }o--|| Entry : "index points at"
  Winner }o--|| Entry : "entryId names"
  SavedSnapshot ||--|{ Entry : "copies name and order"
  SavedSnapshot ||--o{ WaitingEntry : "copies"
```

## 2. Rules

| ID | Rule | Category | Source |
|---|---|---|---|
| BR1.1 | A name is trimmed of spaces at the start and end; it must then be 1-20 characters long, counted as characters a person sees (Unicode code points, so "é" or an emoji counts once). Empty → EMPTY, over 20 → TOO_LONG | validation | FR1.6 |
| BR1.2 | Add appends the trimmed name with `order = nextOrder++`; refused with TOO_MANY at 12 entries; refused with LOCKED while locked | constraint | FR1.2, FR1.5, FR1.9 |
| BR1.3 | Edit replaces one entry's name (by id), keeping its id and order; refused with EMPTY / TOO_LONG / LOCKED; on refusal the entry is unchanged | validation | FR1.3, FR1.6 |
| BR1.4 | Remove deletes one entry by id; refused with TOO_FEW at 2 entries, or LOCKED | constraint | FR1.4, FR1.5 |
| BR1.5 | Repeated names are allowed; every entry is its own slice, found by id or position, never by name | policy | FR1.7, FR1.8 |
| BR1.6 | Names are shown only as text (`textContent`, input `value`) and never become part of a selector or markup | policy | FR1.8, project rule |
| BR2.1 | n slices of 360/n degrees; with rotation 0, slice 0's centre is under the pointer at 270° (9 o'clock, clockwise from the top), and slice i follows clockwise. With s = 360/n and the wheel turned clockwise by `rotation`, the wheel angle under the pointer is a = (270 − rotation) mod 360, and the slice under it is floor(((a − 270 + s/2) mod 360) / s). The pointer is a fixed triangle at the wheel's left edge, outside the turning part, pointing right at the centre | calculation | FR2.1, FR2.4 |
| BR2.2 | Slice i is filled with palette colour i (12 colours, `design-system-mapping.md`) | policy | FR2.2 |
| BR2.3 | Label size is the largest whole size from 24 px down to 12 px at which the label fits in 120 px of radius (starting at r = 150 and reading in to r = 30; changed 2026-12-14 from r = 170, so the pointer never covers a name) and its height is no more than 90 % of the slice width at its inner end. Width is the label's drawn text length at that size (measured by the browser); height is the font size; the slice width at the label's inner end is the chord 2 × r_inner × sin(s/2), with r_inner = 150 − width; if 12 px does not fit, the label is cut and ends with "…" so that it fits at 12 px [FD-Q3] | calculation | FR2.3, FR2.5, FR5.3 |
| BR3.1 | A spin may start only in phase `idle` or `stopped`; otherwise the request is ignored | constraint | FR3.1, FR3.2 |
| BR3.2 | Winner index = floor(random × n), clamped to 0..n−1 | calculation | FR4.1 |
| BR3.3 | The target puts the pointer at a wheel angle inside slice `index`, at least 6° from both edges (5° required plus 1° spare), placed by a second random number; the target rotation is the smallest angle ≥ current rotation + 5 × 360 that gives that position | calculation | FR3.3, FR4.2 |
| BR3.4 | A spin lasts 3000 ms (inside 2.5-3.5 s) with an ease-out curve; it ends on `transitionend`, or on a 3200 ms fallback timer, whichever comes first, once only | policy | FR3.3 |
| BR3.5 | Starting a spin clears the winner text, the highlight and the message | policy | FR3.4 |
| BR4.1 | With `removeWinner` off, a stop leaves the list unchanged | policy | FR6.5 |
| BR4.2 | With `removeWinner` on and more than 2 entries, the winning entry (by id) moves to `waiting` with `takenOffSeq = nextTakenOffSeq++`, 1.5 s after the stop | constraint | FR6.2 |
| BR4.3 | With `removeWinner` on, 2 entries and at least one waiting: the winner stays; waiting entries return, earliest `takenOffSeq` first, as many as fit up to 12 entries; each returning entry is inserted so `entries` stays sorted by `order` [FD-Q1]; message ALL_BACK if none remain waiting, else SOME_BACK (count returned, count left); applied 1.5 s after the stop | constraint | FR6.3, US-Q2 |
| BR4.4 | With `removeWinner` on, 2 entries and none waiting: the winner stays and TOO_FEW is shown at once, with no pause [FD-Q4] | constraint | FR6.4 |
| BR4.5 | The user's own adds, edits and removes never touch `waiting`; a user-removed entry is gone for good | policy | FR6.3 |
| BR5.1 | The snapshot is saved after every successful list change or setting change, and once after each finished spin (after any removal or return); never during `spinning` or `settling` | policy | FR7.1 |
| BR5.2 | At start-up: no snapshot → defaults (Adam, Brett, Charlie, Derek, Eric with order 1-5, removal off, no winner) | policy | FR7.2 |
| BR5.3 | A snapshot is valid only if it parses, `version` = 1, `entries` holds 2-12 valid names, each `waiting` name is valid, every `order` is a unique whole number ≥ 1 across both lists, `takenOffSeq` values are unique whole numbers, `removeWinner` is true or false, and `lastWinnerName` is null or a valid name. Anything else → defaults + LOAD_FAILED | validation | FR7.3 |
| BR5.4 | If reading or writing storage throws → SAVE_BLOCKED; the app keeps working in memory; SAVE_BLOCKED wins over LOAD_FAILED when both apply, and replaces any other message (including ALL_BACK or SOME_BACK) when the save that follows a change fails; this holds for every save, the tick box included | policy | FR7.4 |
| BR5.5 | After a reload, the saved last winner is shown as "Winner: <name>" with no highlight | policy | FR7.5 |
| BR5.6 | Only the snapshot fields are stored, in `localStorage` for this page; no cookies, no network | policy | NFR4 |

## 3. Workflows

### W1. Start-up (US4.1, US4.2, US4.3)
1. SavedState reads key `nameWheel.v1`.
2. If the read throws, the defaults are used with SAVE_BLOCKED. If nothing is stored, the defaults are used. If the snapshot is invalid (BR5.3), the defaults are used with LOAD_FAILED.
3. Roster is built: entries get new ids, keep `order`, and are sorted by `order`. `nextOrder` and `nextTakenOffSeq` are set to the maximum + 1.
4. SpinEngine starts at phase `idle` with rotation 0.
5. The wheel and the list are drawn. The result line shows the saved last winner as text only, if there is one (BR5.5). The message shows the start-up code, if there is one.

### W2. Add, edit, remove (US1.1-US1.3)
1. ListEditor sends the intent (`add(text)`, `edit(id, text)` or `remove(id)`) to AppController.
2. AppController calls Roster. On refusal, it shows the code's message; ListEditor keeps the typed text (add) or leaves the edit field open (edit with Enter).
3. On success: the message is cleared, the wheel and list are redrawn from state (ADR-002), and the snapshot is saved. If the save fails, SAVE_BLOCKED is shown.
4. If a winner is highlighted, the redraw removes the highlight. The winner text stays until the next spin.

### W3. Spin (US2.3-US2.6, US3.1, US3.2)
1. A click, or Enter or Space on the focused wheel, asks AppController to spin. It is ignored unless SpinEngine is `idle` or `stopped` (BR3.1).
2. AppController clears the result, highlight and message (BR3.5). It calls `roster.setLocked(true)`, and the views show the disabled state.
3. SpinEngine returns `{index, rotation}` (BR3.2, BR3.3) and moves to `spinning`. AppController looks up `entries[index]` and keeps `{entryId, name}` as the pending winner.
4. WheelView animates to the rotation (BR3.4).
5. **On the stop**: SpinEngine's rotation becomes the target rotation. The result line shows "Winner: <name>", and WheelView highlights the slice at `index`.
   - a. With removal off (BR4.1): SpinEngine moves to `stopped`, the Roster is unlocked, the snapshot is saved and the controls are enabled.
   - b. With removal on and 2 entries with none waiting (BR4.4): the same as a, plus the TOO_FEW message.
   - c. With removal on otherwise: SpinEngine moves to `settling`. After 1.5 s, Roster applies the result (BR4.2 or BR4.3), and the wheel and list are redrawn. If the winner stayed (a return), it is re-highlighted by `entryId`, since its index may have changed. The message is set (ALL_BACK or SOME_BACK on a return). Then SpinEngine moves to `stopped`, the Roster is unlocked, the snapshot is saved and the controls are enabled.
6. Focus stays on the wheel if it had focus.

### W4. Toggle "Remove the winner" (US3.1)
1. The tick box sends `toggleRemoveWinner(checked)`. It is refused while locked, but the box is disabled then anyway.
2. Roster sets `removeWinner`. The snapshot is saved; if the save fails, SAVE_BLOCKED is shown (BR5.4). Nothing else changes: entries already waiting stay waiting (FR6.5).

### W5. Reload during a spin
Nothing is saved during `spinning` or `settling` (BR5.1). A reload therefore restores the state from before that spin, and the spin is lost (`interaction-spec.md`, decision 5).

## 4. Message codes

| Code | Raised by | Text (exact, from `mockups.md`) |
|---|---|---|
| TOO_MANY | Roster add | The wheel holds at most 12 names |
| TOO_FEW | Roster remove; BR4.4 | The wheel needs at least 2 names |
| EMPTY | Roster add/edit | Type a name first |
| TOO_LONG | Roster add/edit | Names can be up to 20 characters |
| ALL_BACK | Roster return | All names are back on the wheel |
| SOME_BACK | Roster return | {count} names are back on the wheel; {left} are still waiting (with "1 name is" / "1 is" for one) |
| LOAD_FAILED | SavedState | Your saved list could not be loaded, so the starting names are back |
| SAVE_BLOCKED | SavedState | This browser is not saving, so changes will not be remembered |
| LOCKED | Roster | no text: the controls are disabled while locked, so this code only guards against misuse in code and tests |

Roster and SavedState return codes, AppController chooses the one message to show, and ListEditor turns the code into the text above. The "!" before a message is added by CSS (`::before`), so the element's text equals the table text exactly.

## 5. State machines

### 5.1 Spin phase (SpinEngine)

<!-- Text fallback: idle goes to spinning on a spin request. spinning goes to stopped on the stop when removal is off or the TOO_FEW case applies, or to settling when a removal or return will happen. settling goes to stopped after 1.5 s. stopped goes to spinning on a spin request. Requests in spinning or settling are ignored. -->

```mermaid
stateDiagram-v2
  [*] --> idle
  idle --> spinning: spin request
  spinning --> stopped: stop, no removal (BR4.1, BR4.4)
  spinning --> settling: stop, removal or return due (BR4.2, BR4.3)
  settling --> stopped: after 1.5 s, result applied
  stopped --> spinning: spin request
```

Roster's `locked` is true exactly while the phase is `spinning` or `settling`. AppController sets it on each transition.

### 5.2 An entry's life (Roster)

<!-- Text fallback: an entry is created on the list by a user add or at start-up. A user edit keeps it on the list. A user remove deletes it for good. A winner removal moves it to waiting. A return moves it back to the list at its original order. -->

```mermaid
stateDiagram-v2
  [*] --> onList: add or start-up
  onList --> onList: edit (keeps id and order)
  onList --> [*]: user remove
  onList --> waiting: taken off as winner (BR4.2)
  waiting --> onList: returned in original order (BR4.3)
```

## 6. Worked examples (test-ready)

- **E1, return position** [FD-Q1]. These are the same names as the question's example, tested at the Roster level:
  1. The list starts as Adam(1) Brett(2) Charlie(3) Derek(4) Eric(5).
  2. Brett is taken off (seq 1), then Derek (seq 2).
  3. The user adds Fiona(6) and removes Adam. The list is Charlie(3) Eric(5) Fiona(6).
  4. When Brett and Derek return, the list is Brett Charlie Derek Eric Fiona.
- **E1b, the same through a spin**:
  1. The user also removes Charlie. The list is Eric(5) Fiona(6), with Brett and Derek waiting.
  2. With removal on, a spin lands on Eric.
  3. Both return, and the list is Brett Derek Eric Fiona.
  4. "All names are back on the wheel" is shown, and Eric stays, re-highlighted at index 2.
- **E2, no edits**: Adam to Eric, with removal on. The spins take off Charlie, then Adam, then Eric. Brett and Derek remain, and the next spin lands on Derek. All three return, and the list is exactly Adam Brett Charlie Derek Eric.
- **E3, partial return** (AC3.2.3): 2 entries are left and 15 are waiting. The 10 with the lowest `takenOffSeq` return, making 12 entries, and 5 keep waiting. The message reads "10 names are back on the wheel; 5 are still waiting".
- **E4, the winner's index shifts** (AC3.2.1): Adam(1), Charlie(3) are left and Brett(2) is waiting. The winner is Charlie at index 1. After the return the list is Adam Brett Charlie, so Charlie is re-highlighted at index 2, found by `entryId`.
- **E5, a spin from any start**: the rotation is 1234.5°, n = 7, the index is 3, and the second random number is 0.5. The target is ≥ 1234.5 + 1800, and the pointer lands at the centre of slice 3 ± 6° margins. The index under the pointer at the target is 3.

## 7. Settled open points

| Point (origin) | Settled as |
|---|---|
| Return position (User Stories R-02) | `order` per entry; insert sorted [FD-Q1]; E1, E1b, E2. This replaces the story-stage "old position number" answer; AC3.2.4 was reworded to match, confirmed by the owner on 2026-12-14 |
| Waiting-pool limit (Domain Design R-04) | none [FD-Q2]; snapshot validity per BR5.3 |
| Runtime state owners (Domain Design R-01) | §1.1: Roster owns `locked` (set by AppController), SpinEngine owns phase and rotation, AppController owns the winner, the message and the settling timer |
| SpinResult fields (Domain Design R-02) | `{index, rotation}`; AppController adds `entryId`/`name`; re-highlight by `entryId` (E4) |
| Result line owner (Domain Design R-03) | AppController (see `frontend-components.md`) |
| LOCKED and return outcomes (Domain Design R-04) | §4 codes LOCKED, ALL_BACK, SOME_BACK |
| "Needs at least 2" at the stop (Refined Mockups R-01) | no pause [FD-Q4], BR4.4; removal and return happen at 1.5 s (BR4.2, BR4.3) |
| Label fallback (Refined Mockups R-02) | "…" on the wheel only [FD-Q3], BR2.3 |
| "!" prefix (Refined Mockups R-04) | CSS `::before`; the text equals the table |
| Messages at load (Refined Mockups R-03) | SAVE_BLOCKED wins over LOAD_FAILED (BR5.4) |

## Sources

- `unit-of-work.md`, `unit-of-work-story-map.md`, `stories.md`, `requirements.md`, `components.md`, `decisions.md`, `mockups.md`, `interaction-spec.md`, `design-system-mapping.md`
- Current code: `index.html:97-265`
- This stage's questions: [FD-Q1] to [FD-Q4]
