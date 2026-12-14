# Risk and Sequencing Rationale

A **Bolt** is one build pass over a piece of the work, ending in something that runs. The plan has one Unit and so one Bolt. The only sequencing choice is the build order inside that Bolt.

## Heuristic: risk-first

The person chose to build the riskiest parts first [DP-Q1]. This follows the risk-first argument (Cohn, *Agile Estimating and Planning*): resolve the unknowns while changing course is cheap. A formal score such as WSJF (Weighted Shortest Job First: value plus urgency plus risk reduction, divided by size) is not used. With one Bolt it has nothing to rank.

## Why this order

| Order | Part | Risk it retires | Why here |
|---|---|---|---|
| 1 | Roster: removal and return rules | the most intricate behaviour, with open design points (return position, waiting-pool limit, the "needs at least 2" case) carried from four reviews | every later part relies on these rules being right; they are pure, so the tests are fast |
| 2 | SavedState | storage blocked or damaged; the `file://` behaviour in Chrome and Edge (assumption A6) | it depends only on Roster's rules; its failure paths need deciding before the page wiring |
| 3 | SpinEngine | the left-pointer geometry; replacing the top-pointer tests | it is pure; it must be right before the drawing uses it |
| 4 | ListEditor | the keyboard and focus rules; refused edits | it depends on Roster's reason codes |
| 5 | WheelView | label fitting for 12 names of 20 characters; contrast | it depends on SpinEngine's angles |
| 6 | AppController | the settling timing, and the order of saving and redrawing | it joins everything, so it goes last |
| 7 | By-hand checks | Chrome and Edge differences; keyboard-only use | it needs the finished page |

## DAG check

The Unit DAG in `unit-of-work-dependency.md` has one node and no edges, so any order inside the Unit respects it. Inside the Unit, this order also follows the block dependencies in `components.md`:
- SavedState comes after Roster.
- AppController comes after everything.
- WheelView and ListEditor have no dependency on each other.

## Risks that remain

| Risk | Mitigation |
|---|---|
| `localStorage` from `file://` behaves differently in Chrome and Edge (A6) | SAVE_BLOCKED path tested with a fake storage; a by-hand reload check in both browsers |
| Accepted review findings leave gaps that Functional Design must close | listed in `unit-of-work.md`; Functional Design for U1 must settle each before Code Generation |
| The branch with the project rules and `/done-check` (`policies-and-done-check`) is not yet merged into `master` | to be raised with the project owner before Construction branches from `master` |
