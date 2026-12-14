# Performance Design: u1-editable-name-wheel

| Requirement | Design |
|---|---|
| NFR3.1 spin starts within 100 ms | `spin()` does only these steps: check the phase, take two random numbers, compute the index and rotation (constant time), set `locked`, clear the result and highlight, and set the rotor's `transition` and `transform`. The full list redraw for the disabled state toggles the `disabled` attribute on existing controls; it does not rebuild them, so there is no label measuring at spin start. |
| NFR3.2 redraw within 100 ms | Full redraw from state (ADR-002), at most 12 slices and 12 rows. Label size per BR2.3 is measured on one hidden SVG `text` node that is reused for all labels, with `getComputedTextLength()`. The node sits in the live SVG with `visibility: hidden`, never `display: none`, because `display: none` measures 0. A result of 0 counts as not measured and is not cached. The result is cached by (name, slice count), so an unchanged label is not measured again. |
| NFR3.3 size search bounded | The search goes from 24 down to 12 px, at most 13 measures per label. The ellipsis cut shortens one character at a time, at most 20 more measures. Cache as above. |
| NFR3.4 smooth animation | Only `transform` on `g.wheel-rotor` is animated (compositor-friendly). Nothing in the DOM is written between the spin start and the stop, except the fallback timer. The redraw for a removal happens after settling (1.5 s), not during the spin. |
| NFR3.5 small, quick save | One `JSON.stringify` of the snapshot and one `setItem` per BR5.1 event. Nothing is saved during `spinning` or `settling`. |

## Performance budget (per redraw, 12 names)

| Part | Budget |
|---|---|
| Label measuring (cold cache) | ≤ 40 ms |
| Building slices and rows | ≤ 20 ms |
| Save | ≤ 5 ms |
| Spare | ≥ 35 ms |

The tests in NFR3.1 and NFR3.2 (warm-up, best of 5) check the totals. The NFR3.2 test uses new names each round, so the label cache is cold and the worst case is what gets measured. The budget parts are estimates, to be confirmed by that test. The parts are a guide for the code, not separate tests.

## Sources

- `performance-requirements.md`, `security-requirements.md`, `tech-stack-decisions.md` (NFR Requirements)
- `functional-spec.md` (Functional Design), `components.md`, `decisions.md`
