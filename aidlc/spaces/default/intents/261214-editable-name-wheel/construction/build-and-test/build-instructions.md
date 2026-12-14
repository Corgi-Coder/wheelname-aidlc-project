# Build Instructions: Editable Name Wheel

## Dependencies

None. The app is one `index.html` with inline CSS and classic scripts. The tests are in `tests/wheel.test.js`, loaded only with `?test`. There is no package manager, install step, bundler, compiler or build (NFR1, `project.md`).

## Environment

- Windows desktop with current Microsoft Edge at `C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`, used for the automated runs.
- Current Google Chrome at `C:\Program Files\Google\Chrome\Application\chrome.exe`, used for the extra automated run and for checks by hand.
- No environment variables, config files or local services.
- Throwaway browser profiles `.edge-test-profile/` and `.chrome-test-profile/` are git-ignored.

## Build

There is no build step. "Building" means the file opens: double-click `index.html`, and the wheel, the name list and the saved list appear.

## Build verification

1. Open `index.html` from disk with the network off. The wheel shows five names, Adam to Eric (or your saved list), with the pointer at the left.
2. Run the recorded verification command from the project root (see `integration-test-instructions.md`). It prints `ALL TESTS PASSED (49/49)` and exits 0.

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| The test command prints a PowerShell `missing the terminator` error | the single-quote version of the command was run from `cmd` or from inside PowerShell | use the recorded double-quote version, which works from `cmd`, or run the single-quote version from Git Bash |
| No `test-results` block in the output | the page was not opened with `?test`, or the virtual time ran out | check the address ends in `?test`; keep `--virtual-time-budget=10000` |
| The saved list is not remembered | browser storage is turned off for local files | the page shows "This browser is not saving, so changes will not be remembered" (FR7.4); allow site data for local files |
