# Test Results: Editable Name Wheel

**Run on**: 2026-12-14, branch `editable-name-wheel` (uncommitted working tree)

## Build

There is no build step (see `build-instructions.md`). The page opens from `file://`, which the test runs below show.

## Unit and integration tests

| Command | Engine | Exit | Result |
|---|---|---|---|
| Recorded Construction Verification Command (headless Edge), run by the Unit checkpoint | Microsoft Edge (Chromium), real browser engine, headless | 0 | `ALL TESTS PASSED (49/49)` |
| Same, re-run in this stage with the full per-test list | Microsoft Edge, headless | 0 | 49 PASS, 0 FAIL, 0 skipped |
| Same suite in headless Chrome (`chrome.exe`, `.chrome-test-profile`) | Google Chrome, real browser engine, headless | 0 | `ALL TESTS PASSED (49/49)` (Chrome printed two harmless extension-registry warnings to stderr) |

Measured speeds from A8 in Edge, best of 5 after a warm-up:
- spin start: 0.3 ms
- edit redraw: 0.9 ms
- cold full redraw at 12 × 20 wide characters: 3.7 ms, worst 5.4 ms

There is no coverage tool, and the classic scope sets no coverage floor.

## Security search (NFR4.1, NFR4.2, NFR4.5)

The search in `index.html` covered `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `eval(`, `new Function`, `data-name`, `http(s)://`, `fetch(`, `XMLHttpRequest`, `import `, `url(`, `document.cookie`, `src=` and `href=`.

It found one hit: `index.html:580`, `const SVG_NS = 'http://www.w3.org/2000/svg'`. This is the SVG namespace name that `createElementNS` needs; nothing is loaded from it.

## Target Verification Matrix

All browser checks ran in real browser engines (headless Edge and headless Chrome), not in Node or a DOM emulator.

| Target ID | Source | Expected | Actual | Evidence | Owning Stage | Verdict |
|---|---|---|---|---|---|---|
| NFR1.1 | tech-stack-decisions.md | one `index.html`, classic scripts, tests only with `?test` | as expected; runs from `file://` | test runs above; code-summary.md | build-and-test | Met |
| NFR1.2 | tech-stack-decisions.md | no library or framework | none added | security search; `git diff --stat` shows only `index.html` and `tests/wheel.test.js` | build-and-test | Met |
| NFR1.3 | tech-stack-decisions.md | `localStorage` only through SavedState, storage injectable | as expected | V1-V7, A5, A6 PASS | build-and-test | Met |
| NFR2.1 | tech-stack-decisions.md | works in current Chrome and Edge | 49/49 in both | Edge and Chrome runs above | build-and-test | Met |
| NFR2.2 | tech-stack-decisions.md | automated runs in headless Edge | done | recorded command, exit 0 | build-and-test | Met |
| NFR3.1 | performance-requirements.md | spin start < 100 ms | 0.3 ms | A8 PASS | build-and-test | Met |
| NFR3.2 | performance-requirements.md | redraw < 100 ms at 12 × 20 | cold 3.7 ms (worst 5.4 ms) | A8 PASS | build-and-test | Met |
| NFR3.3 | performance-requirements.md | ≤ 13 sizes per label, only on redraw | as designed; within the A8 timings | W4, A8 PASS; code-summary.md | build-and-test | Met |
| NFR3.4 | performance-requirements.md | only `transform` animated; nothing redrawn while spinning | as expected | W6, L6, A6 PASS | build-and-test | Met |
| NFR3.5 | performance-requirements.md | snapshot < 4 KB at 12 + 12 | 2056 bytes | V7 PASS | build-and-test | Met |
| NFR4.1 | security-requirements.md | names only via `textContent` / `value`; no unsafe sinks | as expected | W5, L1, A2 PASS; security search | build-and-test | Met |
| NFR4.2 | security-requirements.md | no attribute or selector from a name | as expected | W5, W7, A2 PASS; no `data-name` | build-and-test | Met |
| NFR4.3 | security-requirements.md | bad saved data → defaults + LOAD_FAILED | 29 bad snapshots refused | V3, A5 PASS | build-and-test | Met |
| NFR4.4 | security-requirements.md | one key, snapshot fields only, no cookies | as expected | V6, A6 PASS | build-and-test | Met |
| NFR4.5 | security-requirements.md | no outside resources or network | none found | A6 PASS; security search | build-and-test | Met |
| NFR4.6 | security-requirements.md | shared `file://` storage accepted as risk | documented; data is names only | security-requirements.md, security-design.md | build-and-test | Met |
| NFR5.1 | tech-stack-decisions.md | keyboard use with native controls; wheel is a button with Enter and Space | as expected | W3, L2-L4, A7 PASS | build-and-test | Met |
| CI-before-merge | org Testing Posture | CI runs the tests before merge | not applicable | the plan runs no CI Pipeline | — | N/A |

All applicable targets are Met. No `Pending` or `Unverified` rows remain.
