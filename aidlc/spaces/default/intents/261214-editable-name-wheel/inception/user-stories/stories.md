# User Stories: Editable Name Wheel

Source requirements: `requirements.md` (FR1-FR7, NFR1-NFR5). Persona: P1 Sam the Organiser, see `personas.md`. Stories are grouped by feature [Q1]. Every acceptance criterion is written so it can become a test written before the code (team Testing Posture: tdd, `team-practices.md`).

Decisions made in this stage's questions, settling points the requirements left open:
- **[Q2]** When winners come back, only as many as fit up to 12 return, earliest-removed first; the rest stay off and come back the next time.
- **[Q3]** A returning name goes back to its old position number (at the end if the list is now shorter); names returning together keep their old order.
- **[Q4]** A name is edited in place: click it, Enter or clicking away saves, Escape cancels, and a refused edit keeps the old name with a message.
- **[Q5]** The wheel can be reached with Tab and spun with Enter or Space.

## Epic 1: Managing the list of names

### US1.1 Add a name
As Sam, I want to type a name and add it to the wheel, so that the wheel matches the people who are actually here.

- **Priority**: Must Have
- **Requirements**: FR1.1, FR1.2, FR1.5, FR1.6, FR1.7
- **Acceptance criteria**:
  - **AC1.1.1** *Given* the list has 5 names, *when* I type "Fiona" and press Enter, *then* the list beside the wheel and the wheel both show 6 names with "Fiona" last, and the input box is empty.
  - **AC1.1.2** *Given* I type "  Al  ", *when* I add it, *then* it is added as "Al".
  - **AC1.1.3** *Given* I type nothing, only spaces, or a name of 21 characters, *when* I try to add it, *then* nothing is added, a message names the problem, and my text stays in the box.
  - **AC1.1.4** *Given* the list has 12 names, *when* I try to add another, *then* nothing is added and "The wheel holds at most 12 names" is shown.
  - **AC1.1.5** *Given* "Adam" is already on the list, *when* I add "Adam" again, *then* the list has two "Adam" entries, each with its own slice.
- **INVEST**: independent of the other stories except that a wheel exists; small (one input, one rule set).

### US1.2 Edit a name in place
As Sam, I want to fix a name directly in the list, so that a typo does not mean removing and re-adding it.

- **Priority**: Must Have
- **Requirements**: FR1.3, FR1.6
- **Acceptance criteria**:
  - **AC1.2.1** *Given* "Charlie" is on the list, *when* I click it, change it to "Charlotte" and press Enter, *then* the list and the wheel show "Charlotte" in the same place. [Q4]
  - **AC1.2.2** *Given* I am editing a name, *when* I click somewhere else on the page, *then* the change is saved as with Enter. [Q4]
  - **AC1.2.3** *Given* I am editing "Brett", *when* I press Escape, *then* the name stays "Brett". [Q4]
  - **AC1.2.4** *Given* I am editing "Brett", *when* I clear it or type 21 characters and press Enter, *then* the name stays "Brett" and a message says why. [Q4]
- **INVEST**: testable on its own with the starting list.

### US1.3 Remove a name
As Sam, I want to remove a name from the wheel, so that people who are absent cannot be picked.

- **Priority**: Must Have
- **Requirements**: FR1.4, FR1.5
- **Acceptance criteria**:
  - **AC1.3.1** *Given* the list is Adam, Brett, Charlie, *when* I remove Brett, *then* the list and the wheel show Adam, Charlie.
  - **AC1.3.2** *Given* the list has exactly 2 names, *when* I try to remove one, *then* nothing is removed and "The wheel needs at least 2 names" is shown.
  - **AC1.3.3** *Given* the list has two "Adam" entries, *when* I remove the second one, *then* only that entry goes and the first "Adam" stays.

### US1.4 Names show exactly as typed
As Sam, I want any name I type to appear exactly as I typed it, so that unusual names are shown correctly and cannot break the page.

- **Priority**: Must Have
- **Requirements**: FR1.8
- **Acceptance criteria**:
  - **AC1.4.1** *Given* I add `O"Brien`, `<b>Al</b>`, `a\b` and `[x]`, *when* they appear in the list, on the wheel and as the winner, *then* each shows character for character, with no bold text or other formatting.
  - **AC1.4.2** *Given* those names are on the wheel, *when* I spin until each one wins and is highlighted, then edit and remove each, *then* every action works and no error occurs.

### US1.5 The list is locked while the wheel spins
As Sam, I want the list to stay fixed during a spin, so that the result always matches what was on the wheel when it started.

- **Priority**: Should Have
- **Requirements**: FR1.9
- **Acceptance criteria**:
  - **AC1.5.1** *Given* the wheel is spinning, *when* I try to add, edit or remove a name, *then* nothing changes.
  - **AC1.5.2** *Given* the wheel has stopped, *when* I add a name, *then* it is added as normal.

## Epic 2: The wheel and spinning

### US2.1 The wheel always matches the list
As Sam, I want the wheel to redraw with one equal slice per name, so that everyone on the list has a clear, readable slice.

- **Priority**: Must Have
- **Requirements**: FR2.1, FR2.2, FR2.3
- **Acceptance criteria**:
  - **AC2.1.1** *Given* the list has n names (any n from 2 to 12), *when* the wheel is drawn, *then* it has exactly n slices of 360/n degrees, labelled clockwise in list order.
  - **AC2.1.2** *Given* any list size from 2 to 12, *when* the wheel is drawn, *then* every slice's colour differs from both neighbours, including the last slice next to the first.
  - **AC2.1.3** *Given* 12 names of 20 characters each, *when* the wheel is drawn, *then* no name's label overlaps a neighbouring slice's label.

### US2.2 The pointer is on the left
As Sam, I want the pointer on the left side of the wheel, so that the winning name is easier for everyone to read. [desc]

- **Priority**: Must Have
- **Requirements**: FR2.4
- **Acceptance criteria**:
  - **AC2.2.1** *Given* the page is open, *when* I look at the wheel, *then* the pointer is on its left side, pointing right at the rim.
  - **AC2.2.2** *Given* the wheel is spinning, *when* it turns, *then* the pointer does not move.

### US2.3 Spin again without reloading
As Sam, I want to click the wheel again after a spin, so that I can pick several times in one sitting.

- **Priority**: Must Have
- **Requirements**: FR3.1, FR3.2, FR3.3, FR3.4, NFR3
- **Acceptance criteria**:
  - **AC2.3.1** *Given* the wheel has just stopped on a winner, *when* I click the wheel, *then* a new spin starts within 100 ms and the previous winner text and highlight disappear.
  - **AC2.3.2** *Given* the wheel is spinning, *when* I click it again, *then* the spin and its result do not change.
  - **AC2.3.3** *Given* any starting angle, *when* a spin runs, *then* it turns clockwise at least 5 full turns, takes 2.5 to 3.5 seconds, and slows down gradually to a stop.
  - **AC2.3.4** *Given* I have just edited the list, *when* I click the wheel, *then* it spins with the edited list.

### US2.4 A fair pick that lands clearly inside a slice
As Sam, I want every slice to have the same chance and the pointer to stop clearly inside one slice, so that nobody can argue about the result.

- **Priority**: Must Have
- **Requirements**: FR4.1, FR4.2
- **Acceptance criteria**:
  - **AC2.4.1** *Given* n slices (n = 2, 5 and 12), *when* 10,000 picks are simulated, *then* each slice wins between (100/n − 2)% and (100/n + 2)% of the time.
  - **AC2.4.2** *Given* any list size from 2 to 12, *when* the wheel stops, *then* the slice under the left pointer is the picked slice, and the pointer is at least 5° from both of its edges.

### US2.5 See who won
As Sam, I want the winner named below the wheel and their slice highlighted, so that everyone in the room sees the result at once.

- **Priority**: Must Have
- **Requirements**: FR5.1, FR5.2
- **Acceptance criteria**:
  - **AC2.5.1** *Given* a spin is running, *when* the wheel stops, *then* "Winner: <name>" appears below the wheel; while spinning, no winner text is shown.
  - **AC2.5.2** *Given* the wheel stops, *when* the winner is shown, *then* exactly one slice is highlighted, and it is the slice under the pointer.
  - **AC2.5.3** *Given* "Adam" appears twice and the second "Adam" slice wins, *when* the wheel stops, *then* the second "Adam" slice is highlighted, not the first.

### US2.6 Spin from the keyboard
As Sam, I want to spin the wheel with the keyboard, so that I can run the whole wheel without a mouse. [Q5]

- **Priority**: Should Have
- **Requirements**: NFR5, FR3.1
- **Acceptance criteria**:
  - **AC2.6.1** *Given* the page is open, *when* I press Tab, *then* the wheel can receive keyboard focus, and the focus is visible.
  - **AC2.6.2** *Given* the wheel has keyboard focus, *when* I press Enter or Space, *then* it spins exactly as on a click.
  - **AC2.6.3** *Given* I use only the keyboard, *when* I add, edit and remove names and toggle the tick box, *then* each works with Tab, Enter, Space and Escape.

### US2.7 Opens by double-click in Chrome and Edge
As Sam, I want to open the wheel by double-clicking the file in Chrome or Edge, so that I can use it anywhere with nothing to install and no network.

- **Priority**: Must Have
- **Requirements**: NFR1, NFR2
- **Acceptance criteria**:
  - **AC2.7.1** *Given* the network is disconnected, *when* I double-click `index.html`, *then* the wheel, the list editor and my saved list all work.
  - **AC2.7.2** *Given* the page source, *when* it is checked, *then* it loads nothing from outside the project folder and uses no library.
  - **AC2.7.3** *Given* current desktop Chrome and current desktop Edge, *when* I add a name, spin, and reload in each, *then* everything works the same in both.

## Epic 3: Removing the winner

### US3.1 Remove each winner automatically
As Sam, I want an option that takes each winner off the wheel, so that nobody is picked twice until everyone has had a turn.

- **Priority**: Must Have
- **Requirements**: FR6.1, FR6.2, FR6.5
- **Acceptance criteria**:
  - **AC3.1.1** *Given* the page opens for the first time, *when* I look at the tick box "Remove the winner after each spin", *then* it is off.
  - **AC3.1.2** *Given* the list is Adam, Brett, Charlie and the tick box is on, *when* a spin lands on Brett, *then* "Winner: Brett" stays shown and the list becomes Adam, Charlie.
  - **AC3.1.3** *Given* "Adam" appears twice, the tick box is on, and the second "Adam" slice wins, *when* the wheel stops, *then* only the second entry is removed.
  - **AC3.1.4** *Given* the tick box is off, *when* a spin ends, *then* nothing is removed, and names already taken off stay off.

### US3.2 Winners come back when too few are left
As Sam, I want the removed names to come back when the wheel runs low, so that the game can keep going without retyping everyone.

- **Priority**: Must Have
- **Requirements**: FR6.3, FR6.4
- **Acceptance criteria**:
  - **AC3.2.1** *Given* the list started as Adam, Brett, Charlie, the tick box is on, and Brett was taken off as a winner, *when* the next spin lands on Charlie with only Adam and Charlie left, *then* "Winner: Charlie" is shown, Charlie stays, Brett is back in position 2, and "All names are back on the wheel" is shown.
  - **AC3.2.2** *Given* 2 names are left and nothing has been taken off as a winner, *when* a spin ends with the tick box on, *then* the winner stays and "The wheel needs at least 2 names" is shown.
  - **AC3.2.3** *Given* 2 names are left and 15 entries are waiting to come back, *when* they come back, *then* the 10 taken off earliest return (making 12), the other 5 stay off for next time, and the message says how many came back. [Q2]
  - **AC3.2.4** *Given* Brett was taken off from position 2 and I have since removed Adam myself, *when* the names come back, *then* Brett returns to his place in the original order, between the names that were around him (the list reads Brett, Charlie, Derek). Names returning together keep their old order. [Q3, replaced by Functional Design FD-Q1, confirmed 2026-12-14]
  - **AC3.2.5** *Given* I added, edited or removed names myself while winners were off, *when* the winners come back, *then* my own changes stay as I left them.

## Epic 4: Remembering between visits

### US4.1 Everything is remembered after a reload
As Sam, I want my list, the tick box, the names taken off and the last winner to be there when I reopen the page, so that I can carry on where I left off.

- **Priority**: Must Have
- **Requirements**: FR7.1, FR7.5, NFR4
- **Acceptance criteria**:
  - **AC4.1.1** *Given* I changed the list, turned the tick box on and spun once, *when* I reload, *then* the same list, the tick box on, and "Winner: <name>" are shown.
  - **AC4.1.2** *Given* winners were taken off before the reload, *when* the wheel later runs low, *then* those names come back as in US3.2.
  - **AC4.1.3** *Given* I reload, *when* the page shows the last winner, *then* no slice is highlighted until the next spin.
  - **AC4.1.4** *Given* any use of the app, *when* its saved data is inspected, *then* only the list, the tick box, the names taken off and the last winner are saved, in this browser's storage for this page; there are no cookies and nothing is sent anywhere.

### US4.2 The first visit starts with five names
As Sam, I want a ready-made list the first time, so that I can try the wheel straight away.

- **Priority**: Must Have
- **Requirements**: FR7.2
- **Acceptance criteria**:
  - **AC4.2.1** *Given* nothing has been saved, *when* I open the page, *then* the list is Adam, Brett, Charlie, Derek, Eric, the tick box is off, and no winner is shown.

### US4.3 Damaged or blocked saving does not stop the wheel
As Sam, I want the wheel to work even when the browser can't load or save my list, so that a storage problem never stops a meeting.

- **Priority**: Should Have
- **Requirements**: FR7.3, FR7.4
- **Acceptance criteria**:
  - **AC4.3.1** *Given* the saved data is damaged or invalid (not 2-12 names of 1-20 characters), *when* I open the page, *then* it starts with the five default names and shows "Your saved list could not be loaded".
  - **AC4.3.2** *Given* the browser does not allow saving, *when* I use the wheel, *then* everything works for this visit and a message says changes will not be remembered.

## Dependencies

- US2.1 (the wheel redraws from the list) underlies US1.1-US1.3 and US3.x. It is built first, but each story is tested on its own with a set list.
- US3.2 builds on US3.1. US4.1 saves the state that US3.2 restores.
- The left pointer (US2.2) changes the angle maths that US2.4 tests.

## Priority Summary

| Priority | Stories |
|---|---|
| Must Have | US1.1, US1.2, US1.3, US1.4, US2.1, US2.2, US2.3, US2.4, US2.5, US2.7, US3.1, US3.2, US4.1, US4.2 |
| Should Have | US1.5, US2.6, US4.3 |
| Could Have | none |
| Won't Have (this time) | logins, hosting, multiple lists, mobile layout, Firefox [desc] |

## Sources

- Initial description: [desc]
- Workflow-selected scope: classic [scope]
- Requirements: `requirements.md` (FR1-FR7, NFR1-NFR5) and its questions
- User Stories questions Q1-Q5 (grouping, overflow at 12, return position, editing, keyboard spin): [Q1]-[Q5]
- Current app: `business-overview.md`, `component-inventory.md`
- Team practices: `team-practices.md`
