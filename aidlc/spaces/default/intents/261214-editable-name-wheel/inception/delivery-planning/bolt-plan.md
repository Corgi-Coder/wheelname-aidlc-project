# Bolt Plan: Editable Name Wheel

A **Bolt** is one build pass over a piece of the work, ending in something that runs. This work has one Unit of Work (`unit-of-work.md`), so it has one Bolt.

Practices applied (`team.md`, `project.md`):
- **Way of Working**: the work is built on a short-lived branch made from `master`, and merged into `master` on this computer when done. There is no pull request.
- **Walking Skeleton**: not used. A walking skeleton is a thin end-to-end slice built first; this team builds changes directly into the working app.
- **Deployment**: none. The work is released by the merge, after `/done-check` reports PASS.
- **Construction settings** (already recorded): checkpoints enabled, one Unit at a time (unit-major), serial.

## Bolt 1: the editable name wheel

| Field | Value |
|---|---|
| Units of Work | U1 `u1-editable-name-wheel` (kind `ui`) |
| Walking-skeleton marker | none (team practice: no walking skeleton) |
| Planned builder | aidlc-developer-agent (AI), with the project owner checking by hand (see `team-allocation.md`) |

**Build order inside the Bolt** [DP-Q1: riskiest first]. Each step is test-first (team TDD): a failing test in `tests/wheel.test.js`, then the code in `index.html`.

1. **Roster**: the list rules, the limits and reason codes; then removal of winners and their return, including the return-position rule, the waiting-pool limit and the "needs at least 2" case.
2. **SavedState**: the snapshot, validation through Roster, and the defaults, LOAD_FAILED and SAVE_BLOCKED (with a fake storage in the tests).
3. **SpinEngine**: n slices, the left-pointer constant, rotation from the current angle, and the spin states, including settling. The replaced tests T1, T2, T7, T8 and `pointerAngleFor` are updated.
4. **ListEditor**: the rows, in-place edit, the × button, the add form, the tick box, the message line, focus and the locked state.
5. **WheelView**: the 12-colour palette, label fitting with its fallback, the left pointer, and highlight by position. The `data-name` selector is removed.
6. **AppController**: start-up and load, the spin sequence with the 1.5 s settling, saving, the result line, the hint text and the two-column layout. The replaced page tests T9, T15 and T16 are updated.
7. **By-hand checks**: keyboard-only use, then the same steps in Chrome and in Edge.

**Definition of Done**
- Every acceptance criterion in `stories.md` has a passing test, or a by-hand check where a person is needed.
- The headless Edge run reports `ALL TESTS PASSED (n/n)` with `data-status="pass"`.
- The existing tests still pass, except those changed because their requirement was replaced.
- `/done-check` reports PASS, with the Chrome and keyboard checks done by a person. This is the project's hard rule before merging into `master`.
- No new library and no new runtime file. The page still opens by double-click.

**Confidence hypothesis** (what shipping this Bolt will prove)
- The winner-removal and return rules hold up across real sequences of spins and edits, including repeats and the 12-name limit, without the list going outside 2-12.
- Saving survives reloads and fails gracefully when storage is blocked or damaged, in both Chrome and Edge from `file://`. Assumption A6 in `requirements.md` is still to be confirmed.

**Expected demo**
1. Open `index.html` by double-click.
2. Add, edit and remove names, and spin several times without reloading.
3. Turn on "Remove the winner" and spin until the names come back.
4. Reload, and see the same list, setting and last winner.
5. Do all of this with the keyboard alone, in Chrome and in Edge.

**Verification command** for the Unit checkpoint: the headless Edge test run, recorded at this stage's approval. It fails when any test fails.
