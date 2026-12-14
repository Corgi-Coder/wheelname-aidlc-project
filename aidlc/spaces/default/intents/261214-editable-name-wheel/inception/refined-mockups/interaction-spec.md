# Interaction Specification: Editable Name Wheel

Screens are in `mockups.md`. Components follow `.claude/knowledge/aidlc-design-agent/component-spec-template.md`. Desktop only: the responsive rows say "n/a" for mobile and tablet, because mobile layout is out of scope.

## Page states

| State | Wheel | List controls | Result line | Ends when |
|---|---|---|---|---|
| idle | clickable and focusable | enabled | empty, or the last winner as text only (after reload) | a spin starts |
| spinning | ignores clicks and keys | disabled | empty | the transition ends (2.5-3.5 s) |
| settling (only with "Remove the winner" on) | highlighted winner; ignores clicks and keys | disabled | "Winner: <name>" | 1.5 s after the stop; then removal or return happens and the page goes to stopped |
| stopped | winner highlighted (if not removed); clickable | enabled | "Winner: <name>" | a spin starts, or the list changes (the highlight clears, and the winner text stays) |

The settling state is a design decision [RM-Q3]. It extends FR1.9 and FR3.2 to cover the 1.5 s pause.

When the list changes after a stop, the wheel redraws, so the highlight goes. The winner text stays until the next spin starts (FR3.4).

## Rendering names (US1.4, FR1.8, project rule on typed names)

- Every name is set with `textContent` (the SVG `<text>` label, the row button, the result line and messages) or with an input's `value`. Never `innerHTML`.
- Slices and rows are found by their position (an index), never by a selector built from the name. This replaces the `[data-name="…"]` lookup at `index.html:240`.
- Messages that include numbers build the string from numbers only. No message includes a name.

## Component: Wheel

| Field | Value |
|---|---|
| Component | Wheel |
| Description | An SVG wheel with n slices and a fixed left pointer; it spins to a random slice |
| Category | input / display |

### States

| State | Description | Trigger |
|---|---|---|
| default | n slices, pointer at 9 o'clock, hand cursor | page load, after a stop or settling |
| hover | hand cursor (no visual change to the slices) | mouseover while idle or stopped |
| focus | 3 px yellow (`--highlight`) focus ring around the wheel's circle, offset 4 px | Tab |
| spinning | rotating clockwise, eased out; arrow cursor | click, Enter or Space while idle or stopped |
| winner | winning slice: 8 px yellow outline and glow; others at 35 % opacity | stop |
| disabled | ignores input during spinning and settling | — |

### Props / Inputs

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| names | array of strings | yes | the five starting names | slice labels in clockwise order from the pointer |
| colors | array of 12 colours | yes | the palette in `design-system-mapping.md` | slice i gets colour i, so neighbours always differ, including the wrap |
| rotation | number (degrees) | yes | 0 | the current angle, kept between spins |
| random | function | yes | `Math.random` | injected so tests can fix it |

### Responsive Behaviour

| Breakpoint | Behaviour |
|---|---|
| mobile (<768px) | n/a (out of scope) |
| tablet (768–1024px) | n/a |
| desktop (>1024px) | 420 × 420 px |

### Accessibility

| Requirement | Implementation |
|---|---|
| ARIA role | `role="button"` on the wheel's `<svg>`, with `tabindex="0"` |
| Keyboard interaction | Tab to focus; Enter or Space spins (Space does not scroll the page) [US-Q5] |
| Label / aria-label | `aria-label="Spin the wheel"`; `aria-disabled="true"` while spinning and settling |
| Contrast ratio | labels: white on each slice colour ≥ 5.5:1; pointer and focus ring yellow on the panel 10.5:1 |
| Screen reader | the result line is `aria-live="polite"` and announces "Winner: <name>" at the stop |
| Focus management | focus stays on the wheel through the spin, so Enter spins again |

## Component: Name list row

| Field | Value |
|---|---|
| Component | NameRow |
| Description | one entry: the name (click to edit) and a × remove button |
| Category | input |

### States

| State | Description | Trigger |
|---|---|---|
| default | the name as a borderless button, left-aligned; × button on the right | render |
| hover | the name gets a subtle underline; the × turns from 60 % to 100 % opacity | mouseover |
| focus | 2 px yellow focus ring on the name button or the × button | Tab |
| editing | a text field (`maxlength` not set, so over-long text can be typed and refused with a message) with the text selected | click, or Enter or Space on the name |
| error | the field stays open with what was typed; the message line explains | Enter with an invalid value |
| disabled | 50 % opacity; ignores input | spinning or settling |

### Props / Inputs

| Prop | Type | Required | Default | Description |
|---|---|---|---|---|
| index | number | yes | — | position in the list (0-based), used for every lookup |
| name | string | yes | — | the entry's text |

### Behaviour

- **Enter** or **blur** with a valid value: save the value (trimmed) and re-render the row and the wheel.
- **Enter** with an invalid value: the field stays open and the message is shown.
- **Blur** with an invalid value: cancel and show the message.
- **Escape**: cancel, with no message.
- After saving or cancelling, focus returns to that row's name button. After blur, focus is wherever the user went.
- **× pressed**:
  - With more than 2 names, the entry is removed. Focus moves to the × of the row that now holds this position, or to the previous row's × when the last row was removed.
  - At 2 names, nothing is removed, the message is shown, and focus stays on the ×.

### Accessibility

| Requirement | Implementation |
|---|---|
| ARIA role | the list is a `<ul>` with an `aria-label="Names on the wheel"`; each row is an `<li>` holding two `<button>`s |
| Keyboard interaction | Tab moves through name, ×, name, ×…; Enter or Space edits or removes; Escape cancels an edit |
| Label / aria-label | the name button's text is the name, with `aria-label` of "Edit <name>"; the × has "Remove <name>" (set as text through the DOM, never as markup) |
| Contrast ratio | name text #f5f6fa on the panel 12.7:1; × uses the same colour |
| Screen reader | changes are announced through the message line (`role="status"`) when there is a message |
| Focus management | described under Behaviour |

## Component: Add name form

| Field | Value |
|---|---|
| Component | AddNameForm |
| Description | a text box and an Add button under the list |
| Category | input |

### States

| State | Description | Trigger |
|---|---|---|
| default | placeholder "Type a name…" | render |
| focus | 2 px yellow focus ring | Tab or click |
| error | the typed text stays; the message line explains | invalid name, or 12 names already |
| disabled | 50 % opacity | spinning or settling |

### Behaviour

- **Enter** in the box, or the Add button: trim the text.
- Refused when it is empty, more than 20 characters, or the list holds 12 names: what was typed stays, and the message line explains.
- Otherwise the name is appended, the box empties, and focus stays in the box.

### Accessibility

| Requirement | Implementation |
|---|---|
| ARIA role | a `<form>` with a text `<input>` and a submit `<button>` |
| Keyboard interaction | Enter submits; Tab moves to Add |
| Label / aria-label | a visually hidden `<label>` "New name" |
| Contrast ratio | input text #f5f6fa on #1d2333, 14.5:1; placeholder at 70 % opacity remains ≥ 4.5:1 |
| Screen reader | refusals are announced through the message line |
| Focus management | focus stays in the input after adding |

## Component: Remove-the-winner tick box

- A native `<input type="checkbox">` with the label "Remove the winner after each spin". It is off by default (FR6.1).
- It is saved whenever it changes (FR7.1), and disabled while spinning and settling.
- Space toggles it.

## Component: Message line

- A `<p role="status" aria-live="polite">` under the tick box. It holds at most one message.
- A new message replaces the old one. The line clears when a spin starts or after a successful add, edit or remove [RM-Q2].
- The saving-blocked message is set again after each failed save, so it stays visible while saving fails.
- Text #f5f6fa, 0.95 rem. A leading "!" is shown so that the message does not rely on colour.

## Component: Result line

- This is unchanged from today, except for one thing. After a reload it shows "Winner: <last winner>" as text only (FR7.5).

## Saving (behaviour seen by the user)

- The list, the tick box, the waiting entries and the last winner are saved after every change, and when a spin finishes, after any removal or return (FR7.1).
- Nothing is saved while a spin is running. A reload during a spin or settling therefore restores the state from before that spin, and the spin is lost. This settles part of R-06 from the requirements review.

## Design decisions for the person to confirm at approval

1. The settling state (1.5 s) disables the list and the wheel, as well as the spin [RM-Q3].
2. The message wording in `mockups.md` → Messages, including the new texts for an empty name, a too-long name, a partial return, unreadable saved data and blocked saving.
3. Each refused edit and each refused add keeps the typed text in the box. On blur, a refused edit cancels instead.
4. The input and the Add button stay enabled at 12 names, and the × buttons stay enabled at 2. Each explains the limit with a message instead of being greyed out.
5. A reload during a spin loses that spin.
6. The position rule for returning names (R-02 from the User Stories review) is not a screen question. It is left to Functional Design, which must define it with a worked example of two names taken off at different times.
