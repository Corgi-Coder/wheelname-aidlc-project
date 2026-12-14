# Performance Requirements: u1-editable-name-wheel

The `ui` Unit runs entirely in one browser tab, with at most 12 names. Its performance needs are responsiveness and smooth animation, not throughput.

| ID | Requirement | Target | How it is checked |
|---|---|---|---|
| NFR3.1 | The spin starts quickly | the wheel's turn is set (transition and transform applied) within 100 ms of the click or key press | automated: one warm-up call, then the best of 5 timed calls; each times the synchronous work from `spin()` until the rotor's `transform` style is set (`performance.now()`), not the paint. Must be under 100 ms. A by-hand look confirms it visually |
| NFR3.2 | A list change shows quickly | add, edit, remove and return redraw the wheel and the list within 100 ms, at 12 names of 20 characters | automated: one warm-up redraw, then the best of 5 timed synchronous redraws (label measuring included) at 12 × 20 wide characters. Must be under 100 ms; by-hand look as fallback |
| NFR3.3 | The label fitting stays cheap | the BR2.3 size search tries at most 13 sizes (24 down to 12 px) for each label, and runs only on redraw, never during the animation | code review, plus NFR3.2 |
| NFR3.4 | The animation stays smooth | the spin moves only the rotor's CSS `transform`; nothing is redrawn or measured while `spinning` | code review; by-hand look in Chrome and Edge |
| NFR3.5 | The save is small and quick | one `localStorage.setItem` per change (BR5.1), with a snapshot under 4 KB at 12 names; the waiting list has no limit (FD-Q2), but at about 60 bytes a name it would take tens of thousands of waiting names to reach the browser's storage limit | automated: snapshot length at 12 + 12 names stays under 4 KB |

## Sources

- `requirements.md` NFR3 (the 100 ms targets), FR3.3 (the 3 s spin)
- `functional-spec.md` BR2.3, BR3.4, BR5.1, [FD-Q2]
