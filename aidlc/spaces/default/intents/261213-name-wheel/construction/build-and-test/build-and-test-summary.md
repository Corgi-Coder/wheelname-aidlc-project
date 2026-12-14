# Build and Test Summary: Name Wheel

## Overall build status and prerequisites

- **Build:** success. There is no build step: `index.html` is the finished app.
- **Prerequisites:** a current desktop browser. For the automated tests, Windows PowerShell plus Microsoft Edge or Google Chrome (both installed here). No packages, Node.js or git needed.

## Test type inventory

- **Unit tests:** 16, in `tests/wheel.test.js`, run inside the page in real browser engines (Edge and Chrome, headless). Written at Code Generation.
- **Additional test instructions:** none generated. The Minimal test strategy adds no integration, performance or security test files.

## Coverage expectations

- Project: one test per requirement plus a happy-path test per component (Minimal strategy). Met: 16 tests across 16 requirement IDs.
- No line-coverage floor applies to the express scope, and no coverage tool is available without installs.
- Units: none (zero-Unit express work).

## Target Verification Matrix

| Target ID | Source | Expected | Actual | Evidence | Owning Stage | Verdict |
|-----------|--------|----------|--------|----------|--------------|---------|
| TC-STRATEGY | code-generation-plan.md § Testing Contract | One test per requirement plus a happy-path test per component | 16 tests, all 16 IDs covered | test-results.md runs 1-2 | build-and-test | Met |
| TC-GREEN | code-generation-plan.md § Testing Contract | Suite stays green | 16/16 pass | test-results.md runs 1-2 | build-and-test | Met |
| TC-CI | org.md § Testing Posture | CI before merge | Not applicable | The plan runs no CI Pipeline | build-and-test | N/A |
| REQ-FR2.2 | requirements.md FR2.2 | 2.5-3.5 s, slowing down | 3000 ms, slowing-down curve | T13 | build-and-test | Met |
| REQ-FR3.1 | requirements.md FR3.1 | 18-22% each over 10,000 picks | 19.3-20.7% | T1 | build-and-test | Met |
| REQ-FR3.2 | requirements.md FR3.2 | At least 5° inside the winning slice | At least 6° | T3 | build-and-test | Met |
| REQ-NFR1 | requirements.md NFR1 | Offline, one file, no install | No external URLs | T16 | build-and-test | Met |
| REQ-NFR2-EDGE | requirements.md NFR2 | Works in Edge | 16/16 | Run 1, real browser | build-and-test | Met |
| REQ-NFR2-CHROME | requirements.md NFR2 | Works in Chrome | 16/16 | Run 2, real browser | build-and-test | Met |
| REQ-NFR2-FIREFOX | requirements.md NFR2 | Works in Firefox | Not run | Firefox not installed here | build-and-test | Unverified |
| REQ-NFR3 | requirements.md NFR3 | Moving within 100 ms | Transform set inside the click handler | T12 | build-and-test | Met |
| REQ-NFR4 | requirements.md NFR4 | Nothing stored | Cookies and storage unchanged | T16 | build-and-test | Met |

## Readiness assessment

- **Build-ready:** yes.
- **Test-ready:** yes. 16/16 pass in Edge and in Chrome.
- **Deployment-ready:** yes, for its intended use (opened locally). Hosting is out of scope.

## Known limitations and outstanding items

- **Firefox not verified:** Firefox is not installed on this machine. To check, install Firefox and open `index.html?test`; the results show at the bottom of the page.
- **Real animation ending:** the end-of-spin from the real 3-second animation is covered by code and a 3.2 s backup timer, not by an automated test. A quick manual spin (Build verification step 2 in `build-instructions.md`) confirms it.
- **Test profiles:** `.edge-test-profile/` and `.chrome-test-profile/` are throwaway folders made by the test commands; consider adding them to `.gitignore`.
