# Domain Design Questions

Context: today `index.html` has a pure-logic layer (pick, rotation, pointer lookup, one-spin state machine) and a page layer (SVG drawing, click handling), with the names fixed in a constant (`architecture.md`). The new work adds:
- a changeable list with rules (FR1, FR6)
- saving and loading (FR7)
- a list editor and messages (`mockups.md`)
- re-spinning and a left pointer (FR2-FR3)

Everything stays in the one `index.html` with no modules or libraries (NFR1, team code style), so "components" here are sections of code inside that file, each with its own job and tests.

## Q1. How should the code be split into building blocks?

A. **Rules apart from the page** (recommended):
   - pure blocks with no page access: **Roster** (the list, the name rules, the limits, removing winners and bringing them back), **SpinEngine** (picking, angles, spin states) and **SavedState** (reading and writing browser storage, checking saved data);
   - page blocks: **WheelView** (drawing), **ListEditor** (the list, the add box, the tick box, messages);
   - **AppController** joins them.
   Each rule can then be tested without the page, following the team's "pure logic kept separate" style.
B. **Fewer, larger blocks**: one **WheelModel** holding the list, the spin and saving together, plus one **Page** block for all drawing and events. Less wiring, but the removal and return rules and the saving rules are tested only together.
C. **Keep the current two layers**: grow the existing logic and page sections, with the list held in the controller.
X. Other (please specify)

[Answer]: A

## Q2. How should the page update after a change (add, edit, remove, removal of the winner, return of names)?

A. **Redraw from the current state each time**: the controller takes the new list and redraws the whole wheel and list. At 12 names at most, this is well inside the 100 ms target (NFR3) and leaves no stale highlight or label behind (recommended).
B. **Update only what changed**: add, change or remove the single slice and row. Less redrawing, but every slice angle changes when n changes, so most of the wheel is redrawn anyway, with more code paths to test.
X. Other (please specify)

[Answer]: A
