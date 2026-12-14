# Cross-Unit Traceability: Name Wheel

**Verdict: PASS.** All 16 requirement IDs are built; none are uncovered or handed off. This is zero-Unit express work, so everything is built in the stage-level Code Generation.

| ID | Requirement (short) | Covered | Owning stage / Unit | Target file | Tests (ran in real browsers: Edge and Chrome, headless) |
|----|---------------------|---------|---------------------|-------------|-----------------------------------------------------------|
| FR1.1 | 5 equal slices, names in order | Yes | code-generation (no Unit) | index.html | T9 |
| FR1.2 | Neighbouring slices differ in colour | Yes | code-generation (no Unit) | index.html | T10 |
| FR1.3 | Fixed pointer at the top | Yes | code-generation (no Unit) | index.html | T11 |
| FR2.1 | Click starts the spin | Yes | code-generation (no Unit) | index.html | T12 |
| FR2.2 | About 3 s, slowing down | Yes | code-generation (no Unit) | index.html | T4, T13 |
| FR3.1 | Equal-chance random winner | Yes | code-generation (no Unit) | index.html | T1, T2 |
| FR3.2 | Stops inside the winning slice, at least 5° from its edges | Yes | code-generation (no Unit) | index.html | T3 |
| FR4.1 | "Winner: <name>" shown after the stop | Yes | code-generation (no Unit) | index.html | T14 |
| FR4.2 | Winning slice highlighted | Yes | code-generation (no Unit) | index.html | T14 |
| FR5.1 | Clicks during the spin ignored | Yes | code-generation (no Unit) | index.html | T6, T15 |
| FR5.2 | Clicks after the stop ignored | Yes | code-generation (no Unit) | index.html | T7, T15 |
| FR5.3 | Reload resets to one new spin | Yes | code-generation (no Unit) | index.html | T8 |
| NFR1 | One file, offline, nothing to install | Yes | code-generation (no Unit) | index.html | T16 |
| NFR2 | Current desktop Chrome, Edge, Firefox | Yes (built); Firefox not verified | code-generation (no Unit) | index.html | All 16 tests in Edge and Chrome; Firefox not installed here |
| NFR3 | Starts moving within 100 ms | Yes | code-generation (no Unit) | index.html | T12 |
| NFR4 | No stored data | Yes | code-generation (no Unit) | index.html | T16 |

Uncovered elements: none.
