# Accessibility Checklist

Target: WCAG 2.1 AA for a desktop-only page, plus NFR5 (keyboard use) and US2.6 (keyboard spin). "Check" says how Build and Test or a person verifies each item.

| # | Item | WCAG | Design | Check |
|---|---|---|---|---|
| A1 | Text contrast ≥ 4.5:1 | 1.4.3 | slice labels ≥ 5.56:1; page text 12.7:1; result text 10.5:1; Add button 12.0:1 (`design-system-mapping.md`) | automated test computes contrast from the palette |
| A2 | UI component contrast ≥ 3:1 | 1.4.11 | pointer and focus rings yellow on the panel, 10.5:1 | by design token |
| A3 | Everything works by keyboard | 2.1.1 | wheel (`tabindex="0"`, Enter or Space), name buttons, × buttons, the input, Add and the tick box | automated key-event tests; a by-hand run with no mouse |
| A4 | No keyboard trap | 2.1.2 | Escape leaves editing; Tab always moves on | by-hand |
| A5 | Visible focus | 2.4.7 | yellow focus rings (`--focus-ring`) | by-hand in Chrome and Edge |
| A6 | Logical focus order | 2.4.3 | wheel → names in order (name, ×) → input → Add → tick box | by-hand |
| A7 | Names and roles | 4.1.2 | wheel `role="button"` with `aria-label="Spin the wheel"`; native buttons, input and checkbox; "Edit <name>" and "Remove <name>" labels | automated attribute checks |
| A8 | Labels for inputs | 3.3.2 | hidden "New name" label; visible tick box label | automated |
| A9 | Status messages announced | 4.1.3 | message line `role="status"`; result line `aria-live="polite"` | automated attribute check |
| A10 | Errors identified in text | 3.3.1 | every refusal has a text message (`mockups.md` → Messages) | automated exact-text tests |
| A11 | Not relying on colour alone | 1.4.1 | winner: outline, glow and dimming of the others, plus the text line; messages start with "!" | by design |
| A12 | Motion | 2.3.3 (AAA, informative) | the spin is the core function and is started by the user; no auto-play | n/a |
| A13 | Disabled state conveyed | 4.1.2 | native `disabled` on controls; `aria-disabled` on the wheel | automated |
| A14 | Names shown as plain text | project rule | `textContent` and `value` only; no selector built from a name | automated with `O"Brien`, `<b>Al</b>`, `a\b`, `[x]` |

Out of scope: mobile and touch targets (mobile layout is out of scope), and screen magnification reflow below 1024 px.
