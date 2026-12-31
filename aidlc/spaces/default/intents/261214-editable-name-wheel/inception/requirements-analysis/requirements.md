# Requirements: Editable Name Wheel

## Intent Analysis

The user wants to turn the one-shot, five-name wheel into a reusable picker: they manage their own list of 2 to 12 names, the list survives a reload, they can spin again and again without reloading, and they can choose to have each winner taken off the wheel. The pointer moves from the top to the left side, which the user finds easier to read. [desc]

- **Type**: Enhancement of an existing single-page app (brownfield). The current behaviour is documented in `business-overview.md`, `architecture.md` and `code-structure.md` in the code knowledge base.
- **Scope**: One page (`index.html`) and its tests (`tests/wheel.test.js`).
- **Complexity**: Standard.
- **Replaces** these requirements of the earlier record `261213-name-wheel`: FR1.1 (five fixed names), FR1.3 (pointer at the top), FR5.1-FR5.3 (one spin per page load), NFR2 (Chrome, Edge and Firefox) and NFR4 (nothing stored). [desc] Everything else from that record is carried forward below under new IDs.

## Functional Requirements

### FR1. Managing the list of names

- **FR1.1** The page shall show the current list of names next to the wheel, in the same order as the slices go clockwise. [desc]
- **FR1.2** The user shall be able to add a name by typing it and pressing Enter or an Add button; the new name goes to the end of the list and appears on the wheel at once. [desc]
  - *Given* the list has 5 names, *when* the user types "Fiona" and presses Enter, *then* the list and the wheel show 6 names with "Fiona" last, and the input box is empty again.
- **FR1.3** The user shall be able to edit any name in the list; the change shows on the wheel at once. [desc]
- **FR1.4** The user shall be able to remove any name from the list; it disappears from the wheel at once. [desc]
- **FR1.5** The list shall always hold between 2 and 12 names. Adding is refused at 12 names and removing is refused at 2 names, each with a message saying why ("The wheel holds at most 12 names" / "The wheel needs at least 2 names"). [desc]
  - *Given* the list has 12 names, *when* the user tries to add another, *then* nothing is added and the message is shown.
  - *Given* the list has 2 names, *when* the user tries to remove one, *then* nothing is removed and the message is shown.
- **FR1.6** A name shall be 1 to 20 characters long after spaces at the start and end are removed. An empty or spaces-only name, or one longer than 20 characters, is refused (when adding or editing) with a message naming the problem, and what the user typed stays in the box so they can fix it. [Q4]
  - *Pass*: "  Al  " is saved as "Al"; "" and "   " are refused; a 20-character name is accepted; a 21-character name is refused.
- **FR1.7** The same name may appear more than once. Each entry is its own slice, so a name entered twice is twice as likely to win. [Q3]
- **FR1.8** Names shall be shown exactly as typed, as plain text, everywhere they appear (wheel, list, winner text, messages). [memory: project rule on typed names]
  - *Pass*: names such as `O"Brien`, `<b>Al</b>`, `a\b` and `[x]` are shown character for character, never as formatting, and adding, editing, spinning, highlighting and removing them all work.
- **FR1.9** The list cannot be changed while the wheel is spinning: add, edit and remove are unavailable until it stops. [assumption]

### FR2. Wheel display

- **FR2.1** The wheel shall be a circle divided into as many equal slices as there are names (360° divided by the number of names), labelled with the names in list order, clockwise. [desc]
  - *Pass*: with n names (2 ≤ n ≤ 12), there are exactly n slices of 360/n degrees, each showing one entry of the list once.
- **FR2.2** Every slice shall have a fill colour different from both of its neighbours, including the last slice next to the first, for every list size from 2 to 12. Each name shall stay readable against its colour.
- **FR2.3** A name of up to 20 characters shall fit within its slice without overlapping a neighbouring slice's name, for every list size from 2 to 12.
- **FR2.4** A fixed pointer shall sit on the left side of the wheel, pointing right at the rim, and shall not move while the wheel spins. [desc]
- **FR2.5** The pointer shall never cover any part of a name on the wheel, wherever the wheel stops. [owner request, 2026-12-14, added after Build and Test]
  - *Pass*: for every list size from 2 to 12, with short and long names, every name starts at least 2 px clear of the pointer's tip, measured in the wheel's 400 × 400 drawing (test W9).

### FR3. Spinning

- **FR3.1** Clicking anywhere on the wheel shall start a spin whenever the wheel is not already spinning: on first load, after a previous spin, and after the list has changed. No reload is needed. [desc] [Q7]
  - *Given* the wheel has just stopped on a winner, *when* the user clicks the wheel, *then* a new spin starts.
- **FR3.2** Clicks on the wheel while it is spinning shall be ignored; the spin and its result do not change.
- **FR3.3** A spin shall last between 2.5 and 3.5 seconds from click to stop, starting fast and slowing down gradually to a stop, and shall turn the wheel clockwise at least 5 full turns from wherever it currently stands.
- **FR3.4** When a new spin starts, the previous winner text and highlight shall be cleared.

### FR4. Random result

- **FR4.1** Each spin shall pick the winning slice at random, every slice equally likely (1 in n). [assumption]
  - *Pass*: over 10,000 simulated picks with n slices, each slice is chosen between (100/n − 2)% and (100/n + 2)% of the time, for n = 2, 5 and 12.
- **FR4.2** The wheel shall stop with the pointer inside the winning slice, at least 5° from either edge of that slice.
  - *Pass*: after the wheel stops, the slice under the left pointer is the picked one, and the pointer is at least 5° from both of its edges, for list sizes 2 to 12.

### FR5. Showing the result

- **FR5.1** When the wheel stops, the page shall show the winning name below the wheel ("Winner: Charlie"). No winner text is shown while the wheel is spinning.
- **FR5.2** When the wheel stops, the winning slice shall be visibly highlighted so it stands out from the others. With repeated names, the highlighted slice is the one under the pointer, not another slice with the same name.
- **FR5.3** When the wheel stops, the winning name on the wheel shall read left to right at the left pointer, starting at the rim and running towards the hub, and shall never be upside down. It is level when the pointer is at the middle of the slice and tilts when the wheel stops nearer an edge. [owner request, 2026-12-14, added after Build and Test]
  - *Pass*: for every list size from 2 to 12 and every slice, the winning label is level when the wheel stops at the slice's centre, and is turned less than 90° from level wherever it stops (tests W8 and A9).

### FR6. Removing the winner

- **FR6.1** The page shall have a tick box, "Remove the winner after each spin", off by default. [Q1]
- **FR6.2** When the tick box is on and the wheel stops, the winning slice's entry shall be taken off the list and the wheel, and the winner text ("Winner: Charlie") stays shown. Only that one entry is removed, even when the same name appears more than once. [Q1] [Q3]
  - *Given* the list is Adam, Brett, Charlie and the tick box is on, *when* a spin lands on Brett, *then* "Winner: Brett" is shown and the list becomes Adam, Charlie.
- **FR6.3** When the tick box is on and removing the winner would leave fewer than 2 names, the winner shall not be removed; instead every entry previously taken off as a winner comes back, in its original place in the list, and a message says the names are back ("All names are back on the wheel"). Names the user added, edited or removed themselves stay as the user left them. [Q5] [Q8]
  - *Given* the list started as Adam, Brett, Charlie, the tick box is on, and Brett was removed as a winner, *when* the next spin lands on Charlie with only Adam and Charlie left, *then* "Winner: Charlie" is shown, Charlie stays, Brett comes back between Adam and Charlie, and the message is shown.
- **FR6.4** If removing the winner would leave fewer than 2 names and no entries have been taken off as winners, the winner stays and the message "The wheel needs at least 2 names" is shown. [Q5]
- **FR6.5** Turning the tick box off stops further removals; entries already taken off stay off until they come back under FR6.3 or the user adds them again.

### FR7. Remembering between visits

- **FR7.1** The list of names, the tick box setting, the entries taken off as winners (so FR6.3 can bring them back) and the last winner shown shall be saved in the browser on this computer whenever they change, and restored when the page is opened again. [desc] [Q6] [assumption]
  - *Given* the user has changed the list, turned the tick box on and spun once, *when* they reload the page, *then* the same list, tick box setting and "Winner: <name>" text are shown.
- **FR7.2** The first time the page is opened, or when nothing was saved, the list shall be Adam, Brett, Charlie, Derek, Eric, the tick box off, and no winner shown. [Q2]
- **FR7.3** If the saved data cannot be read (damaged, or not a valid list of 2-12 names of 1-20 characters), the page shall start as in FR7.2 and show a message that the saved list could not be loaded.
- **FR7.4** If the browser does not allow saving, the wheel shall still work for this visit and the page shall show a message that changes will not be remembered.
- **FR7.5** After a reload, the last winner is shown as text only; no slice is highlighted until the next spin. [assumption]

## Non-Functional Requirements

- **NFR1 Runs locally, nothing to install**: the whole app stays one `index.html` file with plain HTML, CSS and JavaScript (plus the test file loaded only with `?test`), opened by double-clicking it. It makes no network requests and needs no server, build step, download or library. [memory: project rules]
  - *Pass*: with the network disconnected, opening `index.html` from disk shows a working wheel, list editor and saved list.
- **NFR2 Supported browsers**: current desktop Google Chrome and Microsoft Edge. Firefox is no longer supported. [desc]
- **NFR3 Responsiveness**: the wheel starts moving within 100 ms of the click, and a list change appears on the wheel within 100 ms.
- **NFR4 Saved data stays on this computer**: the app saves only what FR7.1 lists, only in this browser's own storage for this page, and nothing else (no cookies, no files, nothing sent anywhere). [desc]
- **NFR5 Keyboard use**: adding, editing and removing names and the tick box can all be done with the keyboard alone (Tab, Enter, Space). [assumption]

## Constraints

- Plain HTML, CSS and JavaScript in `index.html`; no frameworks or libraries without the project owner's yes. [memory: project rules]
- Names are always treated as plain text, never as HTML, code or part of a CSS selector. [memory: project rules]
- Every added or changed requirement gets a test, written before the code; existing tests stay passing and are changed only where their requirement changed. [memory: project and team rules]
- `/done-check` must report PASS (by-hand checks done by a person) before the work is merged into `master`. [memory: project rules]
- Desktop layout only. [desc]

## Assumptions

- **A1**: Every slice has the same chance of winning; nothing weights the result except a name entered more than once (FR1.7). [assumption]
- **A2**: The list cannot be edited mid-spin (FR1.9). Allowing it would mean the slices change under a moving pointer, which makes the result unclear. [assumption]
- **A3**: The entries taken off as winners are saved along with the list (FR7.1); otherwise a reload would lose them and FR6.3 could not bring them back. [assumption]
- **A4**: After a reload the last winner is shown as text only (FR7.5), because with "remove the winner" on that slice is no longer on the wheel. [assumption]
- **A5**: Keyboard use (NFR5) is enough for accessibility here; no screen-reader audit is planned. [assumption]
- **A6**: Saving in the browser works for a page opened from disk in current Chrome and Edge. If it does not on some setup, FR7.4 applies. This is to be confirmed during design. [assumption]

## Out of Scope

- Logins or user accounts [desc]
- Hosting or deploying the app anywhere [desc] (changed 2026-12-31 at the owner's request: GitHub Pages serves a live copy; the app must still run by double-clicking `index.html`)
- More than one list [desc]
- A mobile or touch layout [desc]
- Firefox and other browsers [desc]
- Sound effects
- Undo for edits, history of past spins, or importing and exporting lists

## Open Questions

None.

## Sources

- Initial description: [desc]
- Workflow-selected scope: classic [scope]
- Requirements Analysis questions Q1 (remove the winner), Q2 (starting list), Q3 (repeated names), Q4 (name length), Q5 (fewer than 2 names), Q6 (what is remembered), Q7 (spinning again), Q8 (which list comes back): [Q1]-[Q8]
- Project and team rules in `aidlc/spaces/default/memory/project.md` and `team.md` (`team-practices.md`): [memory]
- Current behaviour: `business-overview.md`, `architecture.md`, `code-structure.md` in `aidlc/spaces/default/codekb/my-aidlc-project/`
