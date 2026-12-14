# Practices Discovery Questions

These settle how this project is worked on. The draft in `team-practices.md` already records what the code and git history show; these are the parts only you can decide.

## Q1. [Developer] Where should finished work land?

Your project has one main branch, `master` (there is no `main` and no online host, so there are no pull requests). The first version was committed straight onto `master`; the latest change (the project rules and the done check) sits on its own branch, `policies-and-done-check`, and is not merged into `master` yet.

A. Each piece of work gets its own short-lived branch, merged into `master` on this computer when it is done (recommended: keeps `master` always working)
B. Commit straight onto `master`
C. Keep working on whatever branch I'm on; I'll merge by hand when I choose
X. Other (please specify)

[Answer]: A

## Q2. [Developer] Build a thin end-to-end slice first?

A walking skeleton is a minimal version that runs the whole way through, built first to prove the pieces connect before the real features go in. Your app already runs end to end, so this mainly matters for new projects.

A. No, the app already works end to end; build the changes directly (recommended)
B. Yes, always start with a thin end-to-end slice
C. Only for brand-new projects, not for changes to an existing app
X. Other (please specify)

[Answer]: A

## Q3. [Quality engineer] Should tests be written before or after the code?

Last time the code for each part was written first, then its tests (the wheel logic, then the page).

A. After: write each part, then its tests (recommended: what you did last time)
B. Before: write a failing test first, then the code to make it pass
C. Mixed: describe the behaviour as test scenarios first, then fill in smaller tests after
X. Other (please specify)

[Answer]: B

## Q4. [Quality engineer] When does a piece of work count as done?

The project has a done check (`/done-check`) that runs the tests, compares the app with its requirements and your rules, and reports PASS, FAIL or INCOMPLETE (INCOMPLETE means something needs a person, such as a look in Chrome).

A. Done means `/done-check` reports PASS (with any by-hand checks done by a person) before the work is merged into `master`, and I want that as a hard rule (recommended)
B. Same as A, but as a habit rather than a hard rule
C. Done means the automated tests pass; the done check is optional
X. Other (please specify)

[Answer]: A

## Q5. [Developer] Which JavaScript style should the code use?

The code uses an older JavaScript style (`var`, no arrow functions or classes). Now that only Chrome and Edge need to work, newer syntax would run fine too, still with no build step and no modules.

A. Keep the existing older style so the whole file stays consistent (recommended)
B. Allow newer syntax (`let`/`const`, arrow functions) in new and changed code
C. Convert the whole file to newer syntax as part of this work
X. Other (please specify)

[Answer]: B
