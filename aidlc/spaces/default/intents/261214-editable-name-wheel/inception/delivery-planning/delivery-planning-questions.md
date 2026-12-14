# Delivery Planning Questions

Context:
- The plan holds one Unit of Work, U1 `u1-editable-name-wheel` (`unit-of-work.md`).
- One person builds it, with the AI developer.
- There is no walking skeleton (`team.md`).
- Nothing is deployed: the work is released by merging into `master` after `/done-check` reports PASS.

So there is one Bolt: one build pass over U1, ending in a working app. Questions about Bolt size, building Bolts at the same time and a formal scoring model do not apply, and are not asked.

## Q1. Inside that one Bolt, what should be built first?

A. **The riskiest parts first**: the rules for removing winners and bringing them back, and saving and restoring, where the open design points sit. Then the list editor, then the wheel and pointer changes (recommended).
B. **The most visible parts first**: the pointer on the left, the redrawn wheel and the list editor, so you can try it early. Then removal and saving.
C. **Story order**: list editing, the wheel and spinning, removing the winner, then remembering.
X. Other (please specify)

[Answer]: A

## Q2. Is anything outside this project going to hold the work up?

A. **Nothing**: everything is in `index.html` and the tests, built on this computer. The only outside step is you opening the finished page in Chrome by hand for the `/done-check` (recommended).
B. Yes (please say what, who owns it, and how long it takes)
X. Other (please specify)

[Answer]: A
