# Story Map: Editable Name Wheel

Every story is built by the single Unit U1 `u1-editable-name-wheel` (kind `ui`), which also builds every screen, control and message in `mockups.md`.

| Story | Unit ID | Directory | Blocks involved |
|---|---|---|---|
| US1.1 | U1 | u1-editable-name-wheel | Roster, ListEditor, AppController |
| US1.2 | U1 | u1-editable-name-wheel | Roster, ListEditor, AppController |
| US1.3 | U1 | u1-editable-name-wheel | Roster, ListEditor, AppController |
| US1.4 | U1 | u1-editable-name-wheel | WheelView, ListEditor, AppController |
| US1.5 | U1 | u1-editable-name-wheel | Roster, SpinEngine, ListEditor, AppController |
| US2.1 | U1 | u1-editable-name-wheel | WheelView |
| US2.2 | U1 | u1-editable-name-wheel | WheelView, SpinEngine |
| US2.3 | U1 | u1-editable-name-wheel | SpinEngine, WheelView, AppController |
| US2.4 | U1 | u1-editable-name-wheel | SpinEngine |
| US2.5 | U1 | u1-editable-name-wheel | WheelView, AppController |
| US2.6 | U1 | u1-editable-name-wheel | WheelView, ListEditor, AppController |
| US2.7 | U1 | u1-editable-name-wheel | AppController (whole page) |
| US3.1 | U1 | u1-editable-name-wheel | Roster, AppController, ListEditor |
| US3.2 | U1 | u1-editable-name-wheel | Roster, AppController, ListEditor |
| US4.1 | U1 | u1-editable-name-wheel | SavedState, Roster, AppController |
| US4.2 | U1 | u1-editable-name-wheel | SavedState, Roster |
| US4.3 | U1 | u1-editable-name-wheel | SavedState, AppController, ListEditor |

## Cross-cutting Rows

There are none between Units. Inside U1, these concerns run across the blocks:
- the plain-text handling of names (US1.4): WheelView, ListEditor and AppController
- the locked state (US1.5): Roster, SpinEngine, ListEditor and AppController

## Implementation Order Within U1

Tests come first for each behaviour (team TDD). The suggested order inside the Unit:
1. Roster
2. SpinEngine with the left pointer
3. SavedState
4. WheelView
5. ListEditor
6. AppController wiring and settling
7. by-hand keyboard and Chrome checks

Delivery Planning and Code Generation may refine this order.

## Coverage Verification

- All 17 stories (US1.1 to US4.3) are assigned to U1.
- U1 has rows.
- No story is marked `none`.
