# Tech Stack Decisions: u1-editable-name-wheel

No new technology. The stack stays as it is (`codekb/my-aidlc-project/technology-stack.md`), with the changes below.

| ID | Decision | Rationale | Alternatives rejected |
|---|---|---|---|
| NFR1.1 | One `index.html` with inline CSS and classic scripts; the tests stay in `tests/wheel.test.js`, loaded only with `?test` | project rule: runs by double-click; ADR-005 | ES modules (blocked on `file://`); a build step (forbidden) |
| NFR1.2 | No library or framework | project rule; the app is small | a UI framework or a test library (needs install and the owner's yes) |
| NFR1.3 | Saving with `window.localStorage`, reached only through SavedState, which takes the storage object as a parameter so tests can pass a stub (including one that throws) | the only browser storage that works from `file://` without asking; injectable for tests | IndexedDB (asynchronous, more code for the same small snapshot); cookies (sent nowhere here, but NFR4 forbids them) |
| NFR2.1 | Target current desktop Chrome and Edge only (both Chromium). Newer JavaScript (`let`, `const`, arrow functions, `Array.from`, `String.prototype` code-point handling) is allowed in new and changed code, per `team.md` | NFR2; team code style | keeping ES5-only (no longer needed without Firefox-era limits) |
| NFR2.2 | Automated tests run in headless Edge with the recorded verification command; Chrome is checked by hand by the owner | `team.md` Testing Posture | adding a Chrome headless run (not required by the team) |
| NFR5.1 | Keyboard support with native elements: `button`, `input`, `input[type=checkbox]`, a `form` for add; the wheel `svg` gets `role="button"`, `tabindex="0"` and Enter/Space handling | NFR5; `accessibility-checklist.md` | custom key handling for every control (native elements already do it) |

## Checked assumption

**A6** (`requirements.md`) says saving works for a page opened from disk in current Chrome and Edge. In Chromium, `localStorage` works for `file://` pages, but every local file shares one storage area. That is why the key name is specific (`nameWheel.v1`) and saved data is always checked (NFR4.3, NFR4.6). If storage is turned off or throws, FR7.4 / BR5.4 applies. The first by-hand check in Build and Test confirms this in both browsers.

## Sources

- `requirements.md` NFR1, NFR2, NFR5, A6; `team.md` Code Style and Testing Posture; `project.md` rules
- `decisions.md` ADR-005; `technology-stack.md`
