# Build Instructions: Name Wheel

## Dependency installation

None. The app is plain HTML, CSS and JavaScript in one file (`index.html`) with no libraries, packages or downloads.

## Environment setup

- Any current desktop browser: Microsoft Edge or Google Chrome (both installed on this machine), or Firefox.
- No environment variables, config files or local services.
- For the automated tests: Windows PowerShell plus Microsoft Edge (`C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`) or Google Chrome (`C:\Program Files\Google\Chrome\Application\chrome.exe`).

## Build commands

None. There is no compile, bundle or transpile step: `index.html` is the finished app.

## Build verification

1. Open `index.html` by double-clicking it (it opens as a `file:///` address). With the network off, the wheel should still show 5 coloured slices (Adam, Brett, Charlie, Derek, Eric) and a yellow pointer at the top.
2. Click the wheel. It should spin for about 3 seconds, slow down, stop with the pointer inside one slice, highlight that slice, and show `Winner: <name>` below the wheel.
3. Click again: nothing happens. Reload the page: the wheel is back to its starting state, ready for one new spin.
4. Run the automated tests from the workspace root (`C:\Users\Ramage\my-aidlc-project`) in PowerShell:

```powershell
& "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --headless=new --disable-gpu --no-first-run --user-data-dir="$PWD\.edge-test-profile" --virtual-time-budget=10000 --dump-dom ("file:///" + (Resolve-Path .\index.html).Path.Replace('\','/') + "?test") | Out-String
```

Pass: the output contains `data-status="pass"` and `ALL TESTS PASSED (16/16)`.

Same tests in Chrome:

```powershell
& "C:\Program Files\Google\Chrome\Application\chrome.exe" --headless=new --disable-gpu --no-first-run --user-data-dir="$PWD\.chrome-test-profile" --virtual-time-budget=10000 --dump-dom ("file:///" + (Resolve-Path .\index.html).Path.Replace('\','/') + "?test") | Out-String
```

## Troubleshooting

- **The test command prints nothing:** the trailing `| Out-String` is missing. Without it, Windows PowerShell 5.1 starts the browser without waiting for it.
- **Chrome prints `ERROR ... external_registry_loader_win.cc ... Missing value path` lines:** these are harmless warnings about Chrome extension registry entries on this machine. Ignore them.
- **`.edge-test-profile` / `.chrome-test-profile` folders appear:** these are throwaway browser profiles made by the test commands, so the runs don't touch your own browser profiles. Delete them any time, or add them to `.gitignore`.
- **The page shows "The wheel could not be drawn: …":** the wheel's start-up code hit an error. The message names it, and the browser's developer console (F12) has the details.
