# Frontend Components: u1-editable-name-wheel

This file covers:
- the page structure
- the state each view receives
- the intents each view raises
- the interaction flows and form validation

The visual and keyboard details are in `interaction-spec.md` and `mockups.md`, and the rules (BR) are in `functional-spec.md`.

## Hierarchy

```
body
├── h1 "Name Wheel"
├── p.hint "Click the wheel or press Enter on it to spin."      (AppController)
└── main#app  (two-column panel)
    ├── div.wheel-column
    │   └── svg.wheel [role=button, tabindex=0, data-testid=wheel] (WheelView)
    │       ├── g.wheel-rotor → g.slice × n (path + text)        (WheelView)
    │       ├── circle.rim, circle.hub
    │       └── polygon.pointer (left, pointing right)
    ├── section.list-column                                     (ListEditor)
    │   ├── h2.list-heading "Names (n of 2-12)"
    │   ├── ul.name-list [aria-label="Names on the wheel", data-testid=name-list]
    │   │   └── li.name-row × n
    │   │       ├── button.name-button  | input.name-input (while editing)
    │   │       └── button.remove-button "×"
    │   ├── form.add-form → label (hidden) + input.add-input + button.add-button "Add"
    │   ├── label → input[type=checkbox].remove-winner-toggle + "Remove the winner after each spin"
    │   └── p.message [role=status, data-testid=message]
    └── p#result.result [aria-live=polite, data-testid=result]  (AppController)
```

The result line is owned by AppController, which writes "Winner: <name>" with `textContent`.

## View inputs (state passed on every redraw, ADR-002)

| View | Receives | Notes |
|---|---|---|
| WheelView `render` | `names` (array of text), `rotation`, `highlightIndex` (number or null), `locked` | it rebuilds all slices; labels follow BR2.3; the palette colour comes from the position |
| WheelView `animateTo` | `rotation`, `onDone` | the CSS transition, `transitionend` and the fallback timer (BR3.4) |
| ListEditor `render` | `entries` ([{id, name}]), `removeWinner`, `locked`, `message` ({code, count, left} or null), `editingId`, `editDraft` | it rebuilds the list; it restores focus to the same control (by entry id and role) |

## Intents raised (handlers passed in by AppController)

| Intent | When | Handler result |
|---|---|---|
| `spin()` | click on the wheel; Enter or Space while the wheel has focus | ignored unless `idle` or `stopped` |
| `add(text)` | Enter in `add-input`, or the Add button | `{ok}` or `{code}`; on `ok` the input empties |
| `beginEdit(id)` | click on `name-button`, or Enter or Space on it | ListEditor shows `name-input` with the name selected |
| `commitEdit(id, text, how)` | `how` = `enter` or `blur` | `{ok}` or `{code}`; on refusal with `enter` the field stays open with the text; with `blur` the edit is cancelled and the message still shows |
| `cancelEdit(id)` | Escape | no message |
| `remove(id)` | the × button | `{ok}` or `{code: TOO_FEW}` |
| `toggleRemoveWinner(checked)` | the tick box changes | saves |

## Interaction flows

1. **Add**: type → Enter → AppController.add → Roster → redraw → save → focus stays in `add-input`.
2. **Edit**: click the name → field with the text selected → Enter → redraw → focus on that row's `name-button`.
3. **Refused edit**: Enter with 21 characters → the TOO_LONG message, the field stays open with the text → Escape → the old name, with no message.
4. **Remove**: × → redraw → focus on the × of the row now at that position, or on the previous row's × if the last row was removed.
5. **Spin by keyboard**: Tab to the wheel → Enter → spin; focus stays on the wheel; the result is announced by `aria-live`.
6. **Locked**: while `spinning` or `settling`, every button, input and the tick box has the `disabled` attribute, and the wheel has `aria-disabled="true"`.

## Form validation

| Field | Rule | On failure |
|---|---|---|
| add-input | BR1.1, BR1.2 | message EMPTY / TOO_LONG / TOO_MANY; the text is kept |
| name-input | BR1.1, BR1.3 | message EMPTY / TOO_LONG; Enter keeps the field open; blur cancels |

There is no `maxlength` attribute, so an over-long name reaches the TOO_LONG message instead of being cut silently.

## Integration points

- No API or network.
- `localStorage`: through SavedState only (BR5.1-BR5.6).
- `window.NameWheel` exposes `createRoster`, `createSpinEngine`, `createSavedState(storage)`, `mount(container, {random, storage})` and the palette, for the tests (ADR-005).
