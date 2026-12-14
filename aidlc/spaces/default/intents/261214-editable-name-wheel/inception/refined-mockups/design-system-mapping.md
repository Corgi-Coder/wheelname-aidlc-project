# Design System Mapping

There is no external design system or component library, and the project rules forbid adding one without the owner's yes. The "design system" is the existing CSS in `index.html:21-88`. This file maps every new element onto it, and lists the few new tokens.

## Existing tokens (kept)

| Token | Value | Used for |
|---|---|---|
| `--bg` | #1d2333 | page background; text-field background (new use) |
| `--panel` | #262d40 | panel; hub |
| `--text` | #f5f6fa | all text; list names; message line |
| `--highlight` | #ffe14d | pointer, winner outline and glow, result text, focus rings (new use) |
| font | "Segoe UI", system-ui, … | everything |

## New tokens

| Token | Value | Purpose |
|---|---|---|
| `--gap` | 32px | the space between the wheel column and the list column |
| `--list-width` | 280px | the list column |
| `--focus-ring` | 3px solid var(--highlight), offset 4px (wheel) or 2px solid var(--highlight), offset 2px (controls) | a visible keyboard focus (NFR5) |
| `--disabled-opacity` | 0.5 | controls while spinning or settling |
| `--settle-ms` | 1500 | the pause before removal or return [RM-Q3] |

## Slice palette

There are 12 colours, one per slice position, so every pair of neighbours differs for any n from 2 to 12, including the last slice next to the first (FR2.2). This replaces the 5-entry `COLORS` at `index.html:174`.

Contrast was measured with the WCAG 2.1 relative-luminance formula. Labels stay white with the existing dark outline.

| Slice | Colour | White text contrast |
|---|---|---|
| 1 | #b03a2e red | 6.02:1 |
| 2 | #1a5276 blue | 8.36:1 |
| 3 | #a04000 orange | 6.51:1 |
| 4 | #5b2c6f purple | 10.32:1 |
| 5 | #196f3d green | 6.21:1 |
| 6 | #943b6b plum | 6.78:1 |
| 7 | #0e6655 teal | 6.88:1 |
| 8 | #6e2c00 brown | 10.38:1 |
| 9 | #1b4f72 navy | 8.72:1 |
| 10 | #7d6608 olive | 5.56:1 |
| 11 | #4a235a violet | 12.51:1 |
| 12 | #145a32 dark green | 8.27:1 |

Every slice colour gives at least 5.56:1 with white text, above the AA 4.5:1 for normal text, so labels stay readable even at the 12 px minimum size. This gives the measurable "readable" that R-05 of the requirements review asked for.

## Element mapping

| New element | Built from | Notes |
|---|---|---|
| Two-column panel | `#app` (flex column → flex row with a wrapping column) | the result line moves to a full-width row under both columns |
| Name row | `<li>` + two `<button>`s, unstyled (transparent background, `--text`) | kebab-case classes: `name-row`, `name-button`, `remove-button` |
| Edit field | `<input type="text">`, `--bg` background, 1px `--text` border at 40 % | class `name-input` |
| Add form | `<form class="add-form">` with `<input>` and `<button>` | the button uses `--highlight` background with `--bg` text (12.0:1) |
| Tick box | native checkbox + `<label>` | `accent-color: var(--highlight)` |
| Message line | `<p class="message" role="status">` | `--text`, 0.95 rem, min-height 1.5 rem so the layout does not jump |
| Count heading | `<h2 class="list-heading">` "Names (n of 2-12)" | 1.1 rem |
| Pointer | existing `.pointer` polygon, moved to the left and pointing right | same fill and stroke |
| `data-testid` values | `wheel`, `result`, `name-list`, `name-row`, `name-button`, `remove-button`, `name-input`, `add-input`, `add-button`, `remove-winner-toggle`, `message` | kebab-case, per team code style |

## Unchanged

The theme, fonts, winner highlight style, dimming of non-winners, result text style and the 420 px wheel size are all unchanged.
