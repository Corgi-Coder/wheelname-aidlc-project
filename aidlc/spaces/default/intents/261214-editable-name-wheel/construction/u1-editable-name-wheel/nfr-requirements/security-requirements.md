# Security Requirements: u1-editable-name-wheel

The `ui` Unit has no login, server, network or other users. Its threats come from the text a person types and from the data saved in the browser, which could be changed by hand in the browser's tools or by another local page.

## Threats considered

| Threat | Where | Effect if not handled |
|---|---|---|
| T1 Markup injection | a typed or saved name such as `<img src=x onerror=alert(1)>` | runs script or breaks the page |
| T2 Selector injection | a name such as `O"Brien` or `a"]` used inside a CSS selector (`index.html:240` today) | the lookup fails or picks the wrong slice |
| T3 Bad saved data | `nameWheel.v1` edited by hand, written by an older or other page, or cut short | crash at start-up, or more than 12 names, or broken names on the wheel |
| T4 Shared storage on `file://` | Chromium gives every local file the same storage, so other local pages can read and write the key | another page could read the names, or overwrite them (T3) |
| T5 Data leaving the computer | any network request, cookie or analytics | names leave this computer |

## Requirements

| ID | Requirement | Answers | How it is checked |
|---|---|---|---|
| NFR4.1 | Names are only ever written with `textContent`, SVG `text` nodes' `textContent`, or an input's `value`; no `innerHTML`, `insertAdjacentHTML`, `document.write`, `eval` or `new Function` in the app | T1, project rule | automated: a name `<b>Al</b>` is shown as those 9 characters in the list, the wheel and the result line; done-check search for the listed calls |
| NFR4.2 | No name is ever part of a selector or attribute used for lookup; slices and rows are found by position or entry id (ADR-003, BR1.5); no attribute value holds a name: the old `data-name` attribute is removed and slice test ids become `slice-<index>` instead of `'slice-' + name` (`index.html:189`) | T2, project rule | automated: names `O"Brien`, `a"]` and two equal names each spin, highlight and remove correctly; search finds no `data-name` and no attribute built from a name |
| NFR4.3 | Saved data is checked in full before use (BR5.3), and any failure falls back to the starting names with LOAD_FAILED; a parse error never stops the page | T3 | automated: invalid JSON, wrong version, 13 names, a 21-character name, a number instead of a name, an empty or spaces-only name, `entries` that is not a list, duplicate `order`, a saved string over 5 000 000 characters (more than the browser can store for the page) → defaults + message; extra unknown keys are ignored, not an error |
| NFR4.4 | Only the snapshot fields are saved, under one key `nameWheel.v1`; nothing else is written to storage, and no cookies | T4, T5, NFR4 | automated: after a save the storage stub holds exactly one key with exactly the BR5.3 fields |
| NFR4.5 | The page makes no network request and loads nothing from outside the project folder | T5, NFR1 | done-check search for `http`, `fetch`, `XMLHttpRequest`, `import`, and `src=`, `href=` or `url(` pointing outside the folder; opening with the network off |
| NFR4.6 | T4 is accepted: names are not secret and the app is for one person on their own computer, so names are not encrypted or hidden from other local pages. The stored data holds only names, their order numbers, the taken-off sequence, the removal setting and the last winner's name. NFR4.3 still protects against data they write | T4 | recorded here as an accepted risk, for the owner to confirm |

## Sources

- `requirements.md` NFR1, NFR4, FR1.8, FR7.3
- `project.md` rule: names are plain text, never HTML, code or part of a CSS selector
- `decisions.md` ADR-003, ADR-004; `functional-spec.md` BR1.5, BR1.6, BR5.3-BR5.6
