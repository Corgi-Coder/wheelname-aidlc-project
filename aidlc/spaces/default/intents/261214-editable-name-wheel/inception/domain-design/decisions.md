# Architecture Decisions: Editable Name Wheel

| ADR | Title | Status | Date |
|---|---|---|---|
| 001 | Keep the rules apart from the page code, in six blocks | Accepted | 2026-12-14 |
| 002 | Redraw the wheel and list from state after every change | Accepted | 2026-12-14 |
| 003 | Identify entries by id and slices by position, never by name | Accepted | 2026-12-14 |
| 004 | Validate saved data through Roster and fall back to the defaults as a whole | Accepted | 2026-12-14 |
| 005 | Keep one file and one global, with blocks exposed for tests | Accepted | 2026-12-14 |

## ADR-001: Keep the rules apart from the page code, in six blocks

**Context**
- The app goes from a fixed list to an editable one with limits, an optional winner removal with returns, and saving.
- The team writes tests first, and its style keeps pure logic separate from drawing and click code, with randomness injected (`team.md`).
- The rules for removal and return (FR6.2-FR6.4) and for saving (FR7) carry the most risk. The person chose this split [DD-Q1].

**Decision**
- There are three pure blocks: Roster, SpinEngine and SavedState.
- There are two page blocks: WheelView and ListEditor.
- AppController joins them. It is the only block that changes state, and the only one that knows the order of a spin (start, animate, show, settle, apply, save).

**Consequences**
- Positive:
  - Each US1 and US3 acceptance criterion can be a test of Roster alone, with no page.
  - Storage failures are tested with a fake storage.
  - A future change to the look leaves the rules alone.
- Negative:
  - There is more wiring code in AppController.
  - The single file grows into clearly marked sections, so it is longer to scroll.
- Neutral: Units Generation decides whether these blocks are built as one unit or several.

**Alternatives Rejected**
- **One WheelModel plus one Page block**: less wiring, but list rules, spin and saving could only be tested together, so a failing test would point at three concerns.
- **Grow the current two layers**: the list would be held in the controller, mixing rules with DOM code against the team's style, and making the removal rules testable only through the page.

## ADR-002: Redraw the wheel and list from state after every change

**Context**
- Every add, edit, remove, winner removal or return changes n, and every slice angle with it.
- NFR3 asks for a change to show within 100 ms. There are at most 12 slices and 12 rows.
- The person chose this approach [DD-Q2].

**Decision**
- After each change, AppController asks WheelView and ListEditor to rebuild their whole output from the current state: the entries, the rotation, the highlighted index (if any), the locked flag and the message.
- The rotation is kept across redraws, so the wheel does not jump.

**Consequences**
- Positive:
  - There is one drawing path to test.
  - A stale highlight, label or colour cannot survive a change.
  - At most 12 slices and 12 rows are rebuilt, a small amount of DOM work, well inside the 100 ms target.
- Negative:
  - The edit field is rebuilt on redraw, so ListEditor must restore focus as `interaction-spec.md` says.
  - No change is animated.
- Neutral: Build and Test checks the 100 ms target with 12 names.

**Alternatives Rejected**
- **Update only the changed slice and row**: every angle changes with n anyway, and focus rules would need per-case code, adding paths to test for no real gain.

## ADR-003: Identify entries by id and slices by position, never by name

**Context**
- Repeated names are allowed (FR1.7). Only the winning entry must be highlighted and removed (FR5.2, FR6.2).
- The project rule says typed names are never part of a CSS selector.
- Today the winner is found with `[data-name="…"]` (`index.html:240`), which breaks with repeats and with names such as `O"Brien`.

**Decision**
- Roster gives each entry an id (a counter within the page session) that is never shown.
- SpinResult carries both the index and the entry id.
- WheelView and ListEditor find slices and rows by their position.
- Names are only ever written with `textContent` or an input's `value`.

**Consequences**
- Positive:
  - Repeats work.
  - Unusual names cannot break lookups or inject markup.
  - Tests can check for the exact entry.
- Negative: ids are not kept stable across reloads unless they are saved. Functional Design decides whether SavedSnapshot stores them.
- Neutral: the `data-name` attribute and its selector are removed.

**Alternatives Rejected**
- **Escaping names inside selectors** (for example with `CSS.escape`): this still ties lookups to names, fails with repeats, and goes against the wording of the project rule.
- **Matching by name and counting occurrences**: this is fragile with edits and returns.

## ADR-004: Validate saved data through Roster and fall back to the defaults as a whole

**Context**
- FR7.3 says unreadable or invalid saved data starts the page as on a first visit and shows a message.
- Saved data could have been edited by hand or written by an older version.
- The validity rules (2-12 names, 1-20 characters) already live in Roster.

**Decision**
- SavedState parses one versioned snapshot and checks it with Roster's own rules.
- Any failure (bad JSON, wrong version, a bad name, a bad count, or a waiting pool that does not fit) discards the whole snapshot. The defaults are used, with LOAD_FAILED.
- If storage throws, SAVE_BLOCKED is reported, and the app runs from memory.

**Consequences**
- Positive:
  - There is one source of truth for the rules.
  - There are no half-loaded states.
  - The message is simple.
- Negative: one bad waiting entry loses the user's whole saved list. This is accepted, because corrupt data is rare and FR7.3 asks for the defaults.
- Neutral: the snapshot carries a version number for future changes.

**Alternatives Rejected**
- **Repair what can be repaired** (keep valid names and drop bad ones): this gives surprising partial lists, and needs rules for each repair that the requirements do not ask for.
- **Separate validation code in SavedState**: two copies of the rules would drift apart.

## ADR-005: Keep one file and one global, with blocks exposed for tests

**Context**
- The app must open by double-click with no build and no modules (NFR1, project rule).
- Classic scripts are required for `file://`.
- Tests load from `tests/wheel.test.js` and reach the code through `window.NameWheel` today.

**Decision**
- All six blocks live in the existing `NameWheel` wrapping function in `index.html`, as clearly commented sections.
- `window.NameWheel` exposes Roster, SpinEngine and SavedState factories, the view builders, and a `mount` that takes injected randomness and storage.
- There is no new file other than the test file.

**Consequences**
- Positive:
  - It still opens by double-click.
  - The tests keep working the same way.
  - Nothing is added to install.
- Negative: one global namespace, and a longer file.
- Neutral: if the file grows too large, splitting into several classic `<script src>` files stays possible later without a build step.

**Alternatives Rejected**
- **ES modules**: blocked by `file://` loading rules in Chrome and Edge, and against the team style.
- **Several script files now**: allowed, but not needed at this size. It would also add files to keep in step for little benefit.
