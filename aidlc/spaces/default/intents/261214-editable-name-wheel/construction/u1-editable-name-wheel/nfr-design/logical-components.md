# Logical Components: u1-editable-name-wheel

There is no infrastructure: one page in one browser tab. The failure domains and protections below are per block (from `components.md`).

| Block | Kind | Failure domain | What can fail | Protection | NFRs applied |
|---|---|---|---|---|---|
| Roster | pure logic | in memory | a bad name or limit | returns a code; state unchanged on refusal | NFR4.1 (input) |
| SpinEngine | pure logic | in memory | none beyond bad input | random function injected; range checks | NFR3.1 |
| SavedState | storage edge | browser `localStorage` | read or write throws; bad data | `try` around every call; full check on load; falls back to defaults | NFR3.5, NFR4.3, NFR4.4, NFR4.6 |
| WheelView | page block | SVG in the page | `transitionend` never fires | fallback timer 3200 ms, finish once only | NFR3.2-NFR3.4, NFR4.1, NFR4.2 |
| ListEditor | page block | DOM list and form | focus lost on redraw | focus restored by entry id and role | NFR4.1, NFR4.2 |
| AppController | wiring | whole page | an exception at start-up | `try` at start-up shows "The wheel could not be drawn: …" in the result line and logs it (as today) | NFR4.5 |

Blast radius: a storage failure affects only saving (SAVE_BLOCKED; the app keeps working in memory). A drawing error stops only the page that hit it; no data is lost, because a save happens only after a successful change.

There are no shared resources other than the one storage key, which is shared with other `file://` pages (NFR4.6).

## Sources

- `performance-requirements.md`, `security-requirements.md`, `tech-stack-decisions.md` (NFR Requirements)
- `functional-spec.md` (Functional Design), `components.md`, `decisions.md`
