# Build and Test Summary: Editable Name Wheel

## Build status

There is no build step. The single `index.html` opens from disk with nothing to install. Prerequisites are current desktop Edge and Chrome.

## Test types

| Type | File | Status |
|---|---|---|
| Unit tests (per block) | `construction/u1-editable-name-wheel/code-generation/unit-test-instructions.md` | 41 tests, all pass |
| Integration (page-level) | `integration-test-instructions.md` | A1-A8, all pass |
| Performance | inside A8 (Standard strategy; no separate file) | Met |
| Security | V3, V6, W5, A2, A6 plus the code search (no separate file) | Met |

## Coverage expectations

- Standard strategy: 5-8 tests per block across six blocks, plus integration tests. The suite has 49 tests.
- The classic scope sets no line-coverage floor, and there is no coverage tool.
- The existing suite stayed green. Old tests were changed only where their requirement was replaced.

## Target Verification Matrix

| Target ID | Source | Expected | Actual | Evidence | Owning Stage | Verdict |
|---|---|---|---|---|---|---|
| NFR1.1-NFR1.3 | tech-stack-decisions.md | single file, no library, storage injectable | as expected | test-results.md | build-and-test | Met |
| NFR2.1-NFR2.2 | tech-stack-decisions.md | Chrome and Edge; headless Edge runs | 49/49 in both engines | test-results.md | build-and-test | Met |
| NFR3.1 | performance-requirements.md | < 100 ms | 0.3 ms | A8 | build-and-test | Met |
| NFR3.2 | performance-requirements.md | < 100 ms | 3.7 ms (worst 5.4 ms) | A8 | build-and-test | Met |
| NFR3.3-NFR3.5 | performance-requirements.md | bounded fitting; transform-only; < 4 KB | as expected; 2056 bytes | W4, W6, V7 | build-and-test | Met |
| NFR4.1-NFR4.6 | security-requirements.md | plain text, safe storage, no outside resources | as expected | test-results.md | build-and-test | Met |
| NFR5.1 | tech-stack-decisions.md | keyboard use | as expected | A7, L2-L4 | build-and-test | Met |
| CI-before-merge | org Testing Posture | — | — | the plan runs no CI Pipeline | — | N/A |

The full matrix is in `test-results.md`.

## Readiness

- **Build-ready:** yes.
- **Test-ready:** yes; 49/49 in real browser engines (headless Edge and headless Chrome).
- **Ready to merge:** not yet. `team.md` and `project.md` require `/done-check` PASS, with the by-hand checks done by the owner, before merging into `master`.

## Outstanding items

- **By-hand checks by the owner:** a Chrome look, a keyboard-only run, opening with the network off, and watching the spin for smoothness. The list is in `integration-test-instructions.md`.
- **Known behaviours to look at:**
  - Names on the left half of the wheel read upside down. This includes the one under the pointer, because labels run from the hub outwards, as in `mockups.md`. The winner is always shown upright in the result line.
  - While one name is being edited, clicking another name takes two clicks to open it.
- **Minor review notes, not fixed:** saved order numbers have no upper bound (only reachable by hand-editing the saved data), and the hint mentions Enter but not Space (it matches `mockups.md`).
- **Branch:** `editable-name-wheel` was made from `policies-and-done-check`, which is not yet merged into `master`. Nothing is committed yet.
