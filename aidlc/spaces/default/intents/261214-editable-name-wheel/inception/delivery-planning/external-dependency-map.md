# External Dependency Map

A **Bolt** is one build pass over a piece of the work, ending in something that runs.

Nothing outside this project holds up the work [DP-Q2]. Everything is built in `index.html` and `tests/wheel.test.js` on this computer, with no APIs, data feeds, approvals or other teams.

| Item | Owner | Lead time | Blocks | If it slips |
|---|---|---|---|---|
| By-hand check in Chrome (and keyboard-only use) for `/done-check` | project owner | minutes, once Bolt 1 is built | the merge of Bolt 1 into `master` | the work stays on its branch, unmerged, until the check is done |
| Microsoft Edge installed (for the headless test run) | this computer | already present (`C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`) | automated verification of Bolt 1 | run the tests by opening `index.html?test` by hand |
