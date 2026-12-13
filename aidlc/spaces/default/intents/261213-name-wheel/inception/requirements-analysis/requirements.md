# Requirements: Name Wheel

## Intent Analysis

The user wants a simple, fair, one-shot random picker: a wheel with five fixed names that spins once when clicked, lands on a random name, and clearly shows who was picked. It runs locally in the user's own desktop browser. Making a fresh pick means reloading the page. [desc]

- **Type**: New single-page web app (greenfield)
- **Scope**: One component (one page)
- **Complexity**: Simple

## Functional Requirements

### FR1. Wheel display

- **FR1.1** The page shall show a circular wheel divided into 5 equal slices labelled, clockwise, "Adam", "Brett", "Charlie", "Derek", "Eric". [desc]
  - *Pass*: on page load, exactly 5 slices of 72° each are visible, each showing one of the five names exactly once.
- **FR1.2** Each slice shall have a fill colour different from the slices next to it, and its name shall be readable against that colour.
- **FR1.3** A fixed pointer shall sit at the top of the wheel and shall not move while the wheel spins. [Q1]

### FR2. Spinning

- **FR2.1** Clicking anywhere on the wheel shall start a spin. [desc]
  - *Given* the page has just loaded, *when* the user clicks the wheel, *then* the wheel starts rotating.
- **FR2.2** A spin shall last about 3 seconds (between 2.5 and 3.5 seconds) from click to stop, starting fast and slowing down gradually to a stop. [Q2]

### FR3. Random result

- **FR3.1** Each spin shall pick the winning name at random, with each of the 5 names equally likely (1 in 5). [desc] [assumption]
  - *Pass*: over 10,000 simulated picks, each name is chosen between 18% and 22% of the time.
- **FR3.2** The wheel shall stop with the pointer inside the winning slice, never exactly on a border between two slices.
  - *Pass*: after the wheel stops, the slice under the pointer is the picked name, and the pointer is at least 5° from either edge of that slice.

### FR4. Showing the result

- **FR4.1** When the wheel stops, the page shall show the winning name in text below the wheel (for example "Winner: Charlie"). [Q1]
  - *Given* a spin is in progress, *when* the wheel stops, *then* the text below the wheel names the slice under the pointer. Before the wheel stops, no winner text is shown.
- **FR4.2** When the wheel stops, the winning slice shall be visibly highlighted (for example a bright outline or glow) so it stands out from the other four. [Q1]

### FR5. One spin per page load

- **FR5.1** Clicks on the wheel while it is spinning shall be ignored. [desc]
  - *Given* the wheel is spinning, *when* the user clicks it again, *then* the spin continues unchanged and the result is not affected.
- **FR5.2** Clicks on the wheel after it has stopped shall be ignored. [desc]
  - *Given* the wheel has stopped on a name, *when* the user clicks it, *then* it does not spin and the result stays the same.
- **FR5.3** Reloading the page shall reset the wheel to its starting, unspun state, ready for one new spin. [desc]

## Non-Functional Requirements

- **NFR1 Runs locally, nothing to install**: the whole app is one `index.html` file with plain HTML, CSS and JavaScript, opened by double-clicking it (a `file://` address). It makes no network requests and needs no server, build step, or downloads. [desc] [Q3]
  - *Pass*: with the network disconnected, opening `index.html` in the browser shows a working wheel.
- **NFR2 Supported browsers**: works on the current desktop versions of Chrome, Edge and Firefox. [assumption]
- **NFR3 Responsiveness**: the wheel starts moving within 100 ms of the click.
- **NFR4 No stored data**: the app stores nothing between page loads (no cookies, local storage, or files). [desc]

## Constraints

- Single file `index.html`, plain HTML/CSS/JavaScript, no frameworks or libraries. [Q3]
- The five names are fixed in the page; there is no way to edit them in the app. [desc]
- Desktop browser layout only. [desc]

## Assumptions

- **A1**: Every name has the same chance of winning; nothing weights the result. The request says "a random name" and gives no weighting. [assumption]
- **A2**: The browser's built-in random number source is good enough; this is a casual picker, not a security or gambling use. [assumption]
- **A3**: "Current desktop Chrome, Edge and Firefox" covers the browser the user will use. [assumption]
- **A4**: The wheel logic's tests can run without installing anything for the app itself (for example a test page opened in the browser, or Node.js if it is already on the machine). The exact test runner is decided at Code Generation. [assumption]

## Out of Scope

- Logins or user accounts [desc]
- Saving or showing past spins or sessions [desc]
- Hosting or deploying the app anywhere [desc]
- A mobile or touch-optimised layout [desc]
- Editing, adding or removing names in the app
- A "spin again" button or any way to spin twice without reloading
- Sound effects

## Open Questions

None.

## Sources

- Initial description: [desc]
- Workflow-selected scope: express [scope]
- Requirements Analysis questions Q1 (result display), Q2 (spin duration), Q3 (build approach): [Q1], [Q2], [Q3]
