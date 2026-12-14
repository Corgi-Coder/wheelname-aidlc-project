# Security Design: u1-editable-name-wheel

There is no authentication, authorization, transport or secrets in scope: the app is local and single-user and makes no network calls. The design is defence in depth around the two inputs, typed text and saved data.

## Layer 1: input checks (Roster)

- Each name is normalised once: `trim()`, then length by code points with `Array.from(name).length` (BR1.1).
- Names are stored as plain strings. Nothing is escaped at storage time, so a name is never double-escaped.

## Layer 2: safe output (WheelView, ListEditor, AppController)

- The only sinks allowed for a name are `node.textContent` (list button, SVG `text`, result line, message counts) and `input.value` (edit field). This answers NFR4.1.
- Elements are built with `document.createElement` / `createElementNS` and `setAttribute` with fixed attribute names and values that are never names: ids, indexes, colours, numbers.
- Lookup is by index or entry id only. Slices carry `data-index` and `data-testid="slice-<index>"`; rows carry `data-entry-id` (a number). No `querySelector` string is ever built from a name. This answers NFR4.2 and ADR-003.
- Banned in the app script: `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `eval`, `new Function`, `setTimeout` with a string argument. Done-check searches for them.

## Layer 3: saved data gate (SavedState → Roster)

Load runs in this order. The first failure gives the defaults plus LOAD_FAILED (NFR4.3, BR5.3, ADR-004):

1. Reading `window.localStorage` itself, or calling `getItem`, throws → defaults with SAVE_BLOCKED (BR5.4). SAVE_BLOCKED wins over LOAD_FAILED. A value of `null` → defaults, with no message.
2. String longer than 5 000 000 characters → fail. This is larger than Chromium lets one page store, so it never rejects data the app itself wrote, and the waiting list stays without a limit (FD-Q2).
3. `JSON.parse` in a `try` → fail on error.
4. Top level is a plain object with `version === 1`, and `entries` and `waiting` are arrays.
5. Every field has the right type, and `removeWinner` is `true` or `false`. Every name in `entries` and in `waiting` passes BR1.1, and 2 ≤ entries ≤ 12. Each `order` is a whole number ≥ 1, unique across both lists together. Each `takenOffSeq` is a whole number ≥ 1, unique. `lastWinnerName` is null or a valid name.
6. Unknown extra keys are ignored.
7. The Roster is built from the checked copy only. The parsed object is never used directly.

## Layer 4: what is stored (NFR4.4, NFR4.6)

- One key, `nameWheel.v1`, holding exactly the snapshot fields. Entry ids are session-only and are not saved. No cookies; `document.cookie` is never touched.
- Accepted risk NFR4.6: other `file://` pages can read the key. The data is names only.

## Layer 5: no outside resources (NFR4.5)

- No `<script src>`, `<link href>`, `@import`, `url(` or `fetch` to anything outside the folder. The only external file is `tests/wheel.test.js`, loaded with `?test`.

## Sources

- `performance-requirements.md`, `security-requirements.md`, `tech-stack-decisions.md` (NFR Requirements)
- `functional-spec.md` (Functional Design), `components.md`, `decisions.md`
