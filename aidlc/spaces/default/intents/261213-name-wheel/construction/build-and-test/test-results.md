# Test Results: Name Wheel

Run date: 2026-12-13

## Build status

- **Success (no build step).** `index.html` is the finished app; there is nothing to compile or install.

## Unit tests

Commands are from `aidlc/spaces/default/intents/261213-name-wheel/construction/code-generation/unit-test-instructions.md`. That is the only test-instructions file (zero-Unit express work), so it is one distinct command, run once. The same tests were also run in Chrome to check NFR2.

| Run | Where it ran | Command | Exit code | Total | Passed | Failed | Skipped |
|-----|--------------|---------|-----------|-------|--------|--------|---------|
| 1 | Microsoft Edge, headless (real Chromium browser engine) | `msedge.exe --headless=new … --dump-dom file:///…/index.html?test \| Out-String` | 0 | 16 | 16 | 0 | 0 |
| 2 | Google Chrome, headless (real Chromium browser engine) | `chrome.exe --headless=new … --dump-dom file:///…/index.html?test \| Out-String` | 0 | 16 | 16 | 0 | 0 |

Both runs ended with `<pre id="test-results" data-status="pass">` and `ALL TESTS PASSED (16/16)`. One Edge line, for example:

```
PASS T1 pickIndex gives each name 18-22% of 10,000 picks (FR3.1) (Adam 20.1%, Brett 20.2%, Charlie 19.7%, Derek 20.6%, Eric 19.3%)
```

T1-T16 all passed in both browsers: T1-T8 cover the wheel logic, T9-T16 the page.

## Failure details

None.

## Coverage report

- No coverage tool is available for in-browser tests without installing anything, and the express scope sets no line-coverage floor. No coverage figure is reported.
- Requirement coverage: all 16 requirement IDs (FR1.1-FR5.3, NFR1-NFR4) trace to `index.html` and to at least one test (see `cross-unit-traceability.md`).

## Not covered by the automated runs

- **Firefox (part of NFR2):** Firefox is not installed on this machine, so the tests did not run there. The app uses only standard HTML, CSS, SVG and JavaScript features that Firefox supports, but this is not verified.
- **The real 3-second animation:** the tests call the wheel's `finish()` directly rather than waiting for the browser's end-of-animation event (`transitionend`). In real use, a 3.2-second backup timer finishes the spin if that event never arrives.

## Target Verification Matrix

| Target ID | Source | Expected | Actual | Evidence | Owning Stage | Verdict |
|-----------|--------|----------|--------|----------|--------------|---------|
| TC-STRATEGY | code-generation-plan.md § Testing Contract, obligations.strategy_volume | One test per requirement plus a happy-path test per component | 16 tests covering all 16 requirement IDs; happy paths T5 (logic) and T12/T14 (page) | Edge and Chrome runs above | build-and-test | Met |
| TC-GREEN | code-generation-plan.md § Testing Contract, obligations.scope_floor | Existing test suite stays green | No earlier suite (greenfield); the new suite is 16/16 green | Edge and Chrome runs above | build-and-test | Met |
| TC-CI | org.md § Testing Posture (CI execution before merge) | CI runs the tests before merge | Not applicable | The plan runs no CI Pipeline (ci-pipeline is SKIP in aidlc-state.md) | build-and-test | N/A |
| REQ-FR2.2 | requirements.md FR2.2 | Spin lasts 2.5-3.5 s and slows down | Transition 3000 ms with a slowing-down curve | T13, Edge and Chrome | build-and-test | Met |
| REQ-FR3.1 | requirements.md FR3.1 | Each name 18-22% over 10,000 picks | 19.3-20.6% (Edge), 19.5-20.7% (Chrome) | T1, Edge and Chrome | build-and-test | Met |
| REQ-FR3.2 | requirements.md FR3.2 | Pointer at least 5° inside the winning slice | At least 6° by design; T3 checks at least 5° for all 5 names and edge random values | T3, Edge and Chrome | build-and-test | Met |
| REQ-NFR1 | requirements.md NFR1 | One file, no network, no install | No external `src`/`href` URLs; nothing installed | T16, Edge and Chrome | build-and-test | Met |
| REQ-NFR2-EDGE | requirements.md NFR2 | Works in current desktop Edge | 16/16 pass | Run 1 (real browser) | build-and-test | Met |
| REQ-NFR2-CHROME | requirements.md NFR2 | Works in current desktop Chrome | 16/16 pass | Run 2 (real browser) | build-and-test | Met |
| REQ-NFR2-FIREFOX | requirements.md NFR2 | Works in current desktop Firefox | Not run | Firefox is not installed on this machine | build-and-test | Unverified |
| REQ-NFR3 | requirements.md NFR3 | Wheel starts moving within 100 ms of the click | The rotate transform is set inside the click handler itself, with no delay | T12, Edge and Chrome | build-and-test | Met |
| REQ-NFR4 | requirements.md NFR4 | Nothing stored between loads | Cookies and local storage unchanged after a spin | T16, Edge and Chrome | build-and-test | Met |

The only open item is a browser target whose sole gap is that Firefox, a real browser engine, is not available here. It is reported at the approval gate rather than treated as a failure.
