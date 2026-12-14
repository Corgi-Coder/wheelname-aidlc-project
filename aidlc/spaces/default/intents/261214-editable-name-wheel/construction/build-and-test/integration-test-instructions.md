# Integration Test Instructions: Editable Name Wheel

There is one Unit, so there are no cross-Unit boundaries. The key boundaries are inside the page:
- AppController ↔ Roster
- AppController ↔ SpinEngine
- AppController ↔ SavedState ↔ browser storage
- AppController ↔ WheelView and ListEditor

They are covered by the page-level tests A1-A8 in `tests/wheel.test.js`, which mount the whole app into a test container in a real browser engine.

## Framework

The project's own in-browser runner (`tests/wheel.test.js`), with:
- injected randomness (`fixedRandom`)
- a storage stub (`withStorageStub`), so the real saved list is never touched
- fake timers for the 1.5 s settling and the spin fallback

## Run

Automated, headless Edge. This is the recorded Construction Verification Command; run it from the project root in `cmd` or PowerShell:

```
powershell -NoProfile -Command "$p = (Resolve-Path .\index.html).Path.Replace('\','/'); $o = & 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe' --headless=new --disable-gpu --no-first-run --user-data-dir=$PWD\.edge-test-profile --virtual-time-budget=10000 --dump-dom ('file:///' + $p + '?test') | Out-String; if ($o -match 'data-status=.pass.' -and $o -match 'ALL TESTS PASSED') { Write-Output ([regex]::Match($o, 'ALL TESTS PASSED \(\d+/\d+\)').Value); exit 0 } else { Write-Output $o; exit 1 }"
```

Automated, headless Chrome, for AC2.7.3: the same command with `C:\Program Files\Google\Chrome\Application\chrome.exe` and `.chrome-test-profile`.

By hand: open `index.html?test` in Chrome and in Edge, and read the results box.

## Boundaries covered

| Boundary | Tests |
|---|---|
| Spin → stop → spin again; result, highlight and message cleared | A1 |
| Winner removal after 1.5 s, redraw | A2 |
| Returns in original order, ALL_BACK, re-highlight by entry | A3 |
| TOO_FEW at once, no settling | A4 |
| Reload restores list, setting and winner text; damaged or blocked storage | A5 |
| Save timing, SAVE_BLOCKED precedence, no cookies or outside URLs | A6 |
| Keyboard spin | A7 |
| Speed targets | A8 |

## Expected coverage

All 49 tests pass. The classic scope sets no line-coverage floor, and there is no coverage tool.

## By-hand checks for the owner (for `/done-check`)

1. In Chrome: open `index.html`, add, edit and remove names, spin, and turn on "Remove the winner".
2. Reload, and check the list is remembered.
3. Do a keyboard-only run: Tab through every control with the focus ring visible, spin with Enter and with Space, edit with Enter and Escape.
4. Open the page with the network off.
5. Watch the spin, and check it slows smoothly.
