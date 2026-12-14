# Business Overview

## Purpose

Name Wheel is a casual, fair random picker that runs on the user's own desktop computer. It shows a coloured wheel with five fixed names (Adam, Brett, Charlie, Derek, Eric). The user clicks the wheel once; it spins for about three seconds and stops on a random name, which is highlighted and announced as "Winner: <name>" (`index.html:2-8`, `index.html:236-247`).

## Users and Context

- A single user at a desktop browser, opening `index.html` by double-clicking it. There are no accounts, no server, and no network use (`index.html:7-8`).
- Origin: the prior intent `261213-name-wheel` (express scope). Its requirements (FR1-FR5, NFR1-NFR4) are referenced by ID in code comments and test names.

## Key Functionality (as built)

| Capability | Where | Prior requirement |
|---|---|---|
| Wheel of 5 equal, differently coloured slices with readable names | `index.html:187-216` | FR1.1, FR1.2 |
| Fixed pointer at the top, outside the rotating group | `index.html:213-214` | FR1.3 |
| Click to spin, about 3 s, fast start and gradual stop | `index.html:252-260`, `index.html:106,175` | FR2.1, FR2.2 |
| Equal-chance random winner, pointer at least 5 degrees inside the slice | `index.html:116-134` | FR3.1, FR3.2 |
| Winner text and highlight shown only when the wheel stops | `index.html:236-247` | FR4.1, FR4.2 |
| One spin per page load; reload to spin again | `index.html:143-166`, `index.html:92` | FR5.1-FR5.3 |
| Single local file, no network, nothing stored | `index.html:2-15` | NFR1, NFR4 |

## Business Rules Embedded in Code

- The name list is fixed and frozen: `Object.freeze(['Adam', 'Brett', 'Charlie', 'Derek', 'Eric'])` (`index.html:104`).
- Every name is equally likely (`index.html:116-120`).
- Only one spin per page load; clicks during and after the spin are ignored (`index.html:154`, `index.html:254`).
- Nothing is saved between loads; the tests assert cookies and storage stay unchanged (`tests/wheel.test.js:310-336`).

## Relevance to the New Intent

The new intent (editable list of 2-12 names, list remembered after reload, spin again without reloading with an option to remove the winner, pointer on the left, Chrome and Edge only) replaces the fixed-names, no-storage and one-spin rules above, and the top-pointer rule. See `code-quality-assessment.md` for the code locations each change touches.

## Out of Scope (both intents)

Logins, hosting, multiple lists and mobile layout.
