---
name: done-check
description: >
  Definition of Done check for this project. Runs the tests, compares the app
  with its requirements and the project policies, and reports PASS or FAIL with
  evidence. Report only; it never fixes anything. Use when the user types
  /done-check or asks whether the work is done or ready to commit.
---

# Done Check

Judge the app as it is on disk now. Earlier claims that the work is finished,
including checked-off stages in the AI-DLC record, are not evidence.

**Report only.** Do not edit, create or delete project files, commit, or
advance or approve an AI-DLC stage. If something fails, report it and stop. The
one expected side effect is the test browser's git-ignored profile folder.

## 1. Find what to check against

- **Policies**: the `NEVER` and `ALWAYS` lines under `## Forbidden`,
  `## Mandated` and `## Corrections` in `aidlc/spaces/default/memory/project.md`.
  Ignore HTML comments; they are only examples. Read the file each time, because
  the policies can change.
- **Requirements**: `aidlc/spaces/default/intents/active-intent` names the
  current record. Read
  `aidlc/spaces/default/intents/<record>/inception/requirements-analysis/requirements.md`.
  If that cursor is missing, use the newest record that has a requirements file.
  If the current record has none yet, say so and use the newest one that does.
- **Earlier requirements**: those in older records still apply unless a newer
  record replaces them. List the replaced ones rather than failing them.

## 2. Run the tests

Run this in PowerShell from the project root. Keep `| Out-String`; without it
PowerShell does not wait for Edge and prints nothing.

```powershell
& "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --headless=new --disable-gpu --no-first-run --user-data-dir="$PWD\.edge-test-profile" --virtual-time-budget=10000 --dump-dom ("file:///" + (Resolve-Path .\index.html).Path.Replace('\','/') + "?test") | Out-String
```

If the current record has its own `unit-test-instructions.md` anywhere under
`construction/` with a different command, use that one.

Read the results inside `<pre id="test-results">`. Tests pass only when it has
`data-status="pass"` and an `ALL TESTS PASSED (n/n)` line. If there are no
results, the tests are NOT VERIFIED, never passed.

## 3. Check each requirement

For every requirement, find the test that covers it and read what the test
asserts; its name alone is not enough. Where there is no test, look at the code.

- **PASS**: a passing test really checks it, or the code plainly shows it.
- **FAIL**: the app does something different, or the behaviour is missing.
- **NOT VERIFIED**: it needs a person, such as a look in Firefox. Say exactly
  what they should do.

## 4. Check each policy

Give each policy the same three results, or **N/A** if nothing in the app
involves it yet. Look for evidence in the code and in `git diff` / `git log`:

- **Runs by double-click**: no external URLs, network calls, module imports or
  build files that the app needs.
- **Tests for changed requirements**: each new or changed requirement has a
  test. Flag tests that were deleted or weakened without a requirement change.
- **Names are plain text**: follow each typed or stored name to everywhere it is
  used. Flag `innerHTML`, `insertAdjacentHTML`, `eval`, and selectors built by
  joining strings. Consider names such as `O"Brien` and `<b>Al</b>`.
- **No unapproved library**: no new script, stylesheet or package file. If there
  is one, ask whether it was approved; do not assume so.
- **Ask about visible doubts**: every visible doubt found in step 5 was put to
  the owner as a question. One that was only written in a report is a FAIL of
  this policy if it is still unresolved.

Check any other policy in the file on its own terms.

## 5. Find what a person still needs to look at

Passing tests show that the app matches its design. They do not show that the
design is right, so collect what the AI noticed but left for a person.

Search every Markdown file in the current record's `construction/` folder,
including each stage's `memory.md`, for:

- sections such as "Known behaviours", "Outstanding items", "Notes for review",
  "Deviations" and "By-hand checks"
- phrases such as "a person should look", "owner to judge", "by hand",
  "not verified" and "upside down"

Give each separate item one result, merging repeats of the same item:

- **RESOLVED**: a later change fixed it, or the owner decided it. Cite the code,
  test, requirement or recorded answer. The note's own wording is not proof.
- **CONFIRMED**: the owner has said in this conversation that they looked and
  are happy, and the app has not changed since. Never assume this or answer for
  them.
- **NOT VERIFIED**: anything else. Put it under "Needs attention" with exactly
  what to open, what to do and what to look for.

Always add one item of your own, even when the record lists nothing: the owner
opens `index.html`, uses the main feature, and checks that everything visible
reads and looks right.

## 6. Report

Use this shape, with plain language a non-developer can follow:

```text
DONE CHECK: PASS | FAIL | INCOMPLETE
Tests: <passed>/<total>
Checked against: <record name>

Needs attention
- <FAIL or NOT VERIFIED> <requirement or policy>: <what is wrong>, <file:line>

Requirements
| ID | Result | Evidence |

Policies
| Policy | Result | Evidence |

Looked at by a person
| Item | Result | Evidence |

Risks (do not affect the result)
- <something that works today but breaks a policy once a likely change is made>
```

- **FAIL** if any test, requirement or policy fails.
- **INCOMPLETE** if nothing fails but something is NOT VERIFIED.
- **PASS** only if every requirement and policy is PASS or N/A, and every item
  for a person is RESOLVED or CONFIRMED.

If the result is INCOMPLETE, end by asking the owner to do the looks listed and
say what they saw. Once they have answered, update the result.

Leave out "Needs attention" or "Risks" when empty. Never round a doubt up to a
PASS.
