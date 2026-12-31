# Team-Level Rules

> This team's affirmed practices and corrections. Loaded after `org.md` as
> strict-additive guidance.
> Populated by the practices-discovery affirmation gate. Edit at the gate,
> not directly.

## Way of Working

We are a one-person project. We work in a git repository on the owner's
computer, with a public copy on GitHub (the remote `origin`). Our long-lived
branch is `master`; there is no `main` branch. Each piece of work gets its own
short-lived branch, made from an up-to-date `master`, and is merged back into
`master` on this computer once it is done (see the definition of done under
Testing Posture). `master` is then pushed to GitHub. Nothing is committed
straight onto `master`, so `master` always holds a working app. There are no
`develop` or release branches.

- **Integration branch**: master
- **Changes reach main**: by direct push
- Each piece of work lives on its own short-lived branch, is merged locally into
  `master` when done, and `master` is then pushed to GitHub. There are no pull
  requests (owner decision, 2026-12-14).

## Walking Skeleton

We do not build a thin end-to-end slice first. The app is one file that already
runs end to end, so each change is built directly into the working app.

- Stance: no walking skeleton.

## Testing Posture

We write tests before the code. For every requirement or behaviour, the failing
test comes first, then the code that makes it pass. The project's
in-browser tests live in `tests/wheel.test.js` and are run by opening
`index.html?test` or by the headless Edge command recorded in the prior
record's `unit-test-instructions.md`.

- **Methodology**: tdd
- **Methodology evidence**: the project owner chose "tests before the code:
  write a failing test first, then the code to make it pass" (interview Q3 = B).
  This is a deliberate change from the previous piece of work, which was built
  test-after.
- **Ordering**: For each requirement or behaviour, write the failing test in
  `tests/wheel.test.js`, run the suite to see it fail, then implement in
  `index.html` until it passes, keeping every existing test green.
- Test volume follows the workflow's Standard test strategy; the classic scope
  adds no extra coverage floor, and the existing suite must stay green.
- Tooling: hand-written in-browser runner, no packages, no coverage tool. Pass
  means `data-status="pass"` and `ALL TESTS PASSED (n/n)` in
  `<pre id="test-results">`; no results means not verified, never passed.
- Automated runs use headless Edge; Chrome is checked by a person opening the
  page by hand.
- Definition of done: the project's `/done-check` reports PASS, with any
  by-hand checks done by a person, before the work is merged into `master`.
  This is a hard rule (see `discovered-rules.md`).

## Guard Policy

<!-- Affirmed by the team. Mode: strict, relaxed, or off. Strict here holds for every intent, whatever one person asks in chat; relaxed or off here applies to every intent whose policy came from its scope, unless project.md or the person sets another; changing this line changes it. A section under the retired Change Control heading, written by an earlier release, is still read. -->

## Deployment

The app is a single `index.html` that runs by double-clicking it. GitHub Pages
also serves the same file from `master` as a public live version (owner request,
2026-12-31), so pushing `master` updates the live version. There is no staging
environment, server code or build step.

- A change is released when, after `/done-check` reports PASS, it is merged into
  `master` and `master` is pushed to GitHub.
- Rollback is reverting the merge commit on `master` and pushing again, which
  also puts the live version back.
- The framework's deploy-on-merge-to-staging default does not apply.

## Code Style

There is no formatter or linter configuration, so the existing code is our
style guide, with one deliberate change: newer JavaScript syntax is allowed in
new and changed code.

- 2-space indentation, single quotes, semicolons, LF line endings.
- New and changed code may use `let` / `const` and arrow functions. Existing
  code is not converted just for style. Still classic scripts only: no ES
  modules, no build step and no libraries, so the page keeps working from
  `file://`. `'use strict'` stays inside each wrapping function.
- Names: camelCase functions and variables, UPPER_SNAKE constants, kebab-case
  CSS classes and `data-testid` values.
- Requirement IDs in comments next to the code that satisfies them (for
  example `FR5.1`).
- Pure logic with no page access kept separate from the drawing and click
  code; randomness passed in so tests can fix it.
## Forbidden

<!-- Team-specific forbidden patterns -->

## Mandated

<!-- Team-specific mandates -->

## Corrections

<!-- Self-learning loop appends here. -->
