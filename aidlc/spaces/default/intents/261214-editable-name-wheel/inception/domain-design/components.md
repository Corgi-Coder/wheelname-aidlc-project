# Components: Editable Name Wheel

Six building blocks, all inside `index.html`, which stays one file with classic scripts and no modules or libraries (NFR1, team Code Style). The split follows the decisions from this stage's questions:
- **[DD-Q1]** The rules (Roster, SpinEngine, SavedState) are kept apart from the page code (WheelView, ListEditor), and AppController joins them.
- **[DD-Q2]** After every change, the page redraws the wheel and the list from the current state.

The decisions are recorded in `decisions.md` (ADR-001 to ADR-005).

```yaml
components:
  - name: Roster
    summary: The list of entries on the wheel, the name rules and limits, and removing winners and bringing them back
    behaviour: >
      Holds 2 to 12 entries in wheel order. Names are trimmed and must be 1 to 20 characters long.
      Repeats are allowed: each entry has its own id, so two "Adam" entries stay distinct.
      Add is refused at 12 entries, and remove is refused at 2. Each refusal returns a reason
      code (TOO_MANY, TOO_FEW, EMPTY, TOO_LONG), never a thrown error, so the page can show
      the fixed message. Changes are refused while locked (spinning or settling, FR1.9).
      When removal is on and a spin's winning entry is reported, one of three things happens.
      The entry is moved to the waiting pool. Or, if that would leave fewer than 2 entries,
      waiting entries come back up to the 12-entry limit, earliest taken off first, and the
      winner stays. Or, with nothing waiting, the winner stays and TOO_FEW is reported
      (FR6.2-FR6.4, US-Q2). The exact position rule for returning entries is defined in
      Functional Design (R-02). Pure: no page access, no storage, no randomness.
    responsibilities:
      - Own the entry list and its order
      - Validate names and enforce the 2-12 limits, returning reason codes
      - Own the remove-the-winner setting and the waiting pool
      - Apply a spin result (remove the winner, or bring entries back)
      - Refuse changes while locked
    depends_on: []
    dependents:
      - component: AppController
        interaction: performs the user's list changes and applies each spin result
        style: sync
      - component: SavedState
        interaction: validates saved data with the same name and limit rules
        style: sync
    external_dependencies: []
    entities:
      - name: Entry
        identifier: id
        attributes: [id, name]
      - name: WaitingEntry
        identifier: entryId
        attributes: [entryId, name, takenOffOrder, placeHint]
      - name: RosterSettings
        identifier: removeWinner
        attributes: [removeWinner]

  - name: SpinEngine
    summary: Picks the winner fairly and works out the angle that lands the left pointer inside it
    behaviour: >
      For n slices (2-12), each of 360/n degrees with slice 0 centred under the pointer at 9 o'clock
      when the rotation is 0: it picks an index with an injected random function, each
      index equally likely (FR4.1). It computes a target rotation of at least 5 extra
      clockwise turns from the current rotation that puts the pointer at least 5 degrees
      inside the winning slice (FR3.3, FR4.2). It maps any rotation back to the slice
      under the pointer. It runs the spin states idle, spinning, settling, stopped and idle
      again, ignoring start requests unless idle or stopped (FR3.2). The pointer angle is
      a named constant, replacing the implied "angle 0 = top" in the current code.
      Pure: no page access.
    responsibilities:
      - Pick the winning index (injected randomness)
      - Compute the target rotation from the current rotation
      - Map a rotation to the index under the pointer
      - Own the spin state machine
    depends_on: []
    dependents:
      - component: AppController
        interaction: starts, settles and finishes spins
        style: sync
    external_dependencies: []
    entities:
      - name: SpinResult
        identifier: spinNumber
        attributes: [spinNumber, index, entryId, name, rotation]

  - name: SavedState
    summary: Saves and restores the list, the setting, the waiting pool and the last winner in browser storage
    behaviour: >
      Writes one versioned snapshot under one storage key whenever the state changes or a spin
      finishes. Nothing is written while a spin is running (FR7.1). On load: no snapshot
      gives the five starting names, with removal off and no winner (FR7.2). A snapshot that
      cannot be parsed, or fails Roster's rules, gives the same defaults plus the
      LOAD_FAILED reason (FR7.3). Storage that throws on read or write gives SAVE_BLOCKED,
      and the app carries on in memory (FR7.4). It stores only what FR7.1 lists, in this
      page's own storage: no cookies and no network (NFR4). Names are stored and read as
      data, never run or parsed as markup. Storage is injected, so tests use a fake.
    responsibilities:
      - Serialise and deserialise the snapshot
      - Validate a loaded snapshot (through Roster) and fall back to defaults
      - Detect blocked storage and report it
    depends_on:
      - component: Roster
        interaction: checks loaded names and counts against the same rules
        style: sync
    dependents:
      - component: AppController
        interaction: loads at start-up and saves after changes
        style: sync
    external_dependencies:
      - name: Browser localStorage (this page's origin)
        kind: other
        purpose: keep the snapshot between visits on this computer
    entities:
      - name: SavedSnapshot
        identifier: storageKey
        attributes: [storageKey, version, entries, waiting, removeWinner, lastWinnerName]
        references:
          - entity: Entry
            owned_by: Roster
            relationship: the snapshot holds copies of the current entries
          - entity: WaitingEntry
            owned_by: Roster
            relationship: the snapshot holds copies of the waiting entries

  - name: WheelView
    summary: Draws the SVG wheel with n slices, the left pointer, the labels and the winner highlight, and animates the spin
    behaviour: >
      Builds the whole wheel from a list of names, a rotation and an optional highlighted
      index, every time it is asked (DD-Q2). Slice i gets palette colour i from the 12
      colours, so neighbours always differ (FR2.2). Labels are set with textContent only.
      Slices are found by position, never by a selector built from a name (FR1.8, project
      rule). It applies the rotation transition and reports when the transition ends, with
      a fallback timer. It shows focus and disabled states and exposes the wheel as a
      focusable button. It holds no rules.
    responsibilities:
      - Render slices, labels, rim, hub and the left pointer
      - Fit labels within each slice
      - Animate to a rotation and report completion
      - Highlight one slice by index
    depends_on: []
    dependents:
      - component: AppController
        interaction: redraws after changes, starts the animation, highlights the winner
        style: sync
    external_dependencies:
      - name: Browser SVG and CSS transitions
        kind: other
        purpose: drawing and animating the wheel
    entities: []

  - name: ListEditor
    summary: The list column (rows with in-place edit and remove buttons), the add box, the tick box, the count heading and the message line
    behaviour: >
      Renders rows from the entries every time it is asked. It sends the user's intents
      (add, edit, cancel-edit, remove, toggle removal) to handlers it is given, and never
      changes the list itself. It shows one message at a time from a reason code, using the
      fixed wording in mockups.md. It disables all controls while locked. Names are set as
      text or input values only. It follows the keyboard and focus rules in
      interaction-spec.md.
    responsibilities:
      - Render the list rows, the add form, the tick box and the count heading
      - Turn clicks and keys into user intents
      - Show the message for a reason code
      - Manage focus after edits and removals
    depends_on: []
    dependents:
      - component: AppController
        interaction: redraws after changes, sets the message and the locked state, receives user intents through handlers
        style: event
    external_dependencies:
      - name: Browser DOM
        kind: other
        purpose: form controls and list markup
    entities: []

  - name: AppController
    summary: Starts the page and joins the rules to the views; the only block that changes state
    behaviour: >
      At start-up it loads through SavedState, builds the Roster, and draws both views, with
      the last winner shown as text only (FR7.5). On a user intent it calls Roster, then
      redraws, saves and shows any message. On a spin request (click, Enter or Space) it asks
      SpinEngine to start, locks Roster and the views, clears the previous result and
      message, and animates. On transition end it shows the winner and highlight. With
      removal on, it waits 1.5 s (settling), applies the result to Roster, redraws, saves
      and unlocks. It exposes the blocks on window.NameWheel for the tests.
    responsibilities:
      - Start-up and load
      - Route user intents to Roster and redraw
      - Run the spin sequence, including settling
      - Save after each change and each finished spin
      - Choose which message to show
    depends_on:
      - component: Roster
        interaction: list changes, the setting, applying spin results, locking
        style: sync
      - component: SpinEngine
        interaction: start, settle and finish spins
        style: sync
      - component: SavedState
        interaction: load at start-up, save after changes
        style: sync
      - component: WheelView
        interaction: redraw, animate, highlight
        style: sync
      - component: ListEditor
        interaction: redraw the list, show messages, lock controls
        style: sync
    dependents: []
    external_dependencies:
      - name: Browser timers
        kind: other
        purpose: the 1.5 s settling pause and the transition fallback
    entities: []
```

## Component Diagram

<!-- Text fallback: AppController depends on Roster (list changes, spin results), SpinEngine (spins), SavedState (load and save), WheelView (draw and animate) and ListEditor (list, messages, lock). SavedState depends on Roster (validation rules). Roster, SpinEngine, WheelView and ListEditor depend on nothing. SavedState uses browser localStorage; WheelView uses SVG and CSS transitions; ListEditor uses the DOM. ListEditor sends user intents back to AppController through handlers it is given. -->

```mermaid
flowchart TD
  ctrl["AppController"] -->|list changes, spin results| roster["Roster"]
  ctrl -->|start, settle, finish| spin["SpinEngine"]
  ctrl -->|load, save| saved["SavedState"]
  ctrl -->|redraw, animate, highlight| wheel["WheelView"]
  ctrl -->|redraw, message, lock| list["ListEditor"]
  saved -->|validate saved names| roster
  list -.->|user intents via handlers| ctrl
  saved --- store[("localStorage")]
```

The dashed edge is a callback the controller passes in. It is not a dependency, so the graph has no cycle.

## Component Summary

| Component | Purpose | Depends On | Dependents | Entities Owned |
|---|---|---|---|---|
| Roster | entries, name rules, limits, winner removal and return | — | AppController, SavedState | Entry, WaitingEntry, RosterSettings |
| SpinEngine | fair pick, left-pointer angles, spin states | — | AppController | SpinResult |
| SavedState | save and restore, validation of saved data | Roster | AppController | SavedSnapshot |
| WheelView | SVG wheel, labels, highlight, animation | — | AppController | — |
| ListEditor | list rows, add box, tick box, messages | — | AppController | — |
| AppController | start-up, wiring, spin sequence, saving | Roster, SpinEngine, SavedState, WheelView, ListEditor | — | — |

## Entity Ownership

| Entity | Owning Component | Identifier | Attributes | References |
|---|---|---|---|---|
| Entry | Roster | id | id, name | — |
| WaitingEntry | Roster | entryId | entryId, name, takenOffOrder, placeHint | — |
| RosterSettings | Roster | removeWinner | removeWinner | — |
| SpinResult | SpinEngine | spinNumber | spinNumber, index, entryId, name, rotation | — |
| SavedSnapshot | SavedState | storageKey | storageKey, version, entries, waiting, removeWinner, lastWinnerName | Entry (Roster), WaitingEntry (Roster) |

`placeHint` is what Functional Design will use to put a returning entry back (R-02 from the User Stories review). Its exact meaning is defined there.

## External Dependencies

| Component | Dependency | Kind | Purpose |
|---|---|---|---|
| SavedState | Browser localStorage (this page) | other | keep the snapshot between visits |
| WheelView | Browser SVG and CSS transitions | other | drawing and animating |
| ListEditor | Browser DOM | other | form controls and list |
| AppController | Browser timers | other | the settling pause and the transition fallback |

## Rationale

| Component | Why it is a separate building block |
|---|---|
| Roster | Distinct concern and data ownership: all list rules, including the removal and return logic, the most intricate rules in this change. It is pure, so every acceptance criterion in US1 and US3 can be a fast test |
| SpinEngine | Distinct concern: fairness and geometry. It already exists as a pure block. It changes from a fixed 5 names and a top pointer to n names and a left pointer |
| SavedState | Distinct change rate and failure modes: storage can be missing, blocked or corrupt, and it is tested with a fake storage |
| WheelView | Distinct concern: SVG drawing. It changes with the visual design, not with the rules |
| ListEditor | Distinct concern: form controls, keyboard and focus behaviour. It changes with the interaction design |
| AppController | The single place that sequences changes. It keeps the views and rules free of each other |

### Mapping from today's code (`component-inventory.md`)

| Today | Becomes |
|---|---|
| NameWheel Logic (`index.html:97-166`) | SpinEngine (generalised to n slices and the left pointer). The list moves to Roster |
| Wheel Renderer (`index.html:169-216`) | WheelView (12-colour palette, label fitting, left pointer) |
| Wheel Controller (`index.html:218-265`) | AppController (spin sequence) plus WheelView (animation, highlight by index) |
| Page Bootstrap (`index.html:281-290`) | AppController start-up |
| Page Styles | extended for ListEditor and the focus states |
| Test Loader, Test Runner and Suite | unchanged harness; the replaced tests are updated (T1, T2, T7-T9, T15, T16, `pointerAngleFor`) |

### Alternatives Rejected

The alternatives were offered in [DD-Q1] and [DD-Q2], and are detailed in ADR-001 and ADR-002:
- **Fewer, larger blocks** (WheelModel plus Page): the removal, return and saving rules could only be tested together.
- **Keep the two layers**: the list would live in the controller, mixing rules with page code.
- **Update only what changed**: angles change with n anyway, so it would add code paths for no gain.

## Sources

- Initial description: [desc]; Workflow-selected scope: classic [scope]
- `requirements.md`, `stories.md`, `mockups.md`, `interaction-spec.md`
- `architecture.md`, `component-inventory.md` (current code)
- `team-practices.md` (pure logic kept separate, randomness injected, classic scripts)
- This stage's questions: [DD-Q1], [DD-Q2]
