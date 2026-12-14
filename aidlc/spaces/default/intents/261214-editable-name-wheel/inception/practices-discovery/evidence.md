# Practices Discovery Evidence

> Lead: aidlc-pipeline-deploy-agent. Draft 2026-12-14T03:11:22Z; integrated
> with the interview answers 2026-12-14T03:18:08Z, at commit
> `794cafc38dd2f40edd683babe637870e4f3f7d0d`. Collaborators are off for the
> classic scope, so no support reviews ran and there are no contribution files;
> the evidence below is the lead's alone.
> Brownfield. Prior affirmed baseline: `memory/team.md` is empty; `memory/project.md`
> holds four affirmed rules (2026-12-13) that this stage does not restate.

## What was inspected

| Source | What it showed |
|---|---|
| `code-structure.md` (codekb) | Two project files: `index.html` (whole app, 309 lines) and `tests/wheel.test.js` (runner and T1-T16, 339 lines). Pure-logic / page split; ES5 revealing-module style; camelCase, UPPER_SNAKE, kebab-case naming; requirement IDs in comments; `data-testid` hooks. |
| `technology-stack.md` (codekb) | HTML5, inline SVG, CSS3, ES5 JavaScript. No package manager, bundler, linter, formatter or CI. Tests run headless in Edge or by hand with `?test`. Target narrows to desktop Chrome and Edge. |
| `dependencies.md` (codekb) | No external dependencies; browser built-ins only. Adding any is governed by the existing project rule. |
| `code-quality-assessment.md` (codekb) | 16 tests, no coverage tool, no linter, no CI. Several tests encode requirements this intent replaces (T1, T2, T3, T7, T8, T9, T14, T15, T16); T4-T6, T10-T13 must keep passing. |
| `architecture.md` (codekb) | Client-only single-file monolith; classic scripts (no ES modules) so it works from `file://`; injected randomness for deterministic tests. |
| `business-overview.md` (codekb) | Single user, local desktop, no accounts, hosting or network; hosting is out of scope for both intents. |
| `git log` / `git branch` | 3 commits by one author, all on 2026-12-13: `6b5ec97` AI-DLC setup and `63c9bd5` app + tests, both on `master`; `794cafc` policies + done-check on branch `policies-and-done-check`, not yet merged. No `main` branch. No remote. `init.defaultBranch` = `master`. |
| `.gitignore` lines 32-34 | Project's own entries ignore the throwaway Edge and Chrome test profiles used by the test commands. |
| `.gitattributes` | AI-DLC managed block only; no project line-ending or diff rules. |
| `index.html` (indentation sample) | 2-space indent, single quotes, semicolons, LF endings. |
| Prior record `261213-name-wheel/construction/code-generation/unit-test-instructions.md` | Headless Edge `--dump-dom` command with `| Out-String`; pass = `data-status="pass"` and `ALL TESTS PASSED (n/n)`; Chrome/Firefox checked by hand. |
| Prior record `code-generation-plan.md` | Testing contract recorded as test-after, ordering "implement each testable layer, then write and run that layer's tests". |
| `.claude/skills/done-check/SKILL.md` | Project-owned Definition-of-Done check: runs the headless Edge tests, checks every requirement and every `project.md` policy, reports PASS / FAIL / INCOMPLETE; report only. |
| `aidlc-state.md` (this record) | Scope classic (`skeleton: off`), depth Standard, test strategy Standard; CI pipeline and all operation stages skipped. |

## What was inferred (before the interview)

The interview settled every point below; where the owner's answer differs from
the inference, the answer wins (see Interview decisions).

- **Way of Working**: trunk-based, solo, local-only. The integration branch is
  `master` as git names it; the framework default `main` does not exist here
  and should not be used. The latest change used a short-lived branch; the
  earlier one went straight onto `master`, so the habit is not settled. No
  remote means no pull requests; changes would land by local merge.
- **Walking Skeleton**: not useful here; the app already runs end to end, and
  the classic scope sets `skeleton: off`.
- **Testing Posture**: test-after, matching the prior work and the framework
  default; Standard test strategy; no coverage floor for classic; existing
  tests stay green except those whose requirement changes (already a project
  rule). The done-check skill suggests the owner wants a single PASS/FAIL gate
  before calling work done.
- **Deployment**: none. Opened from disk; "released" = merged into `master`;
  rollback = revert the commit.
- **Code Style**: no tool config; existing conventions are consistent and are
  the de facto style. Whether ES5-only is a deliberate choice or an accident
  of the first build is unknown; with Firefox dropped, modern syntax would
  work in both target browsers without a build step.

## Discrepancy to note

The dispatch context named the main branch as `main`. The repository has no
`main` branch: the long-lived branch is `master`. The interview confirmed
`master` as the integration branch (Q1), so any later merge or worktree step
must use `master` rather than the framework default `main`.

## Interview decisions

Source: `practices-discovery-questions.md`, answered by the project owner.

| Question | Answer | What it settles |
|---|---|---|
| Q1. Where should finished work land? | A | Each piece of work gets its own short-lived branch, merged into `master` on this computer when done. Recorded as `Integration branch: master` and `Changes reach main: by direct push` (local merge; there is no pull-request host). |
| Q2. Build a thin end-to-end slice first? | A | No walking skeleton; the app already runs end to end, so changes are built directly. |
| Q3. Tests before or after the code? | B | Tests first: a failing test, then the code to make it pass. Methodology `tdd`. This changes the previous piece of work's test-after approach. |
| Q4. When does work count as done? | A | `/done-check` must report PASS, with any by-hand checks done by a person, before work is merged into `master`, and the owner wants this as a hard rule. Recorded under `## Mandated` in `discovered-rules.md`. |
| Q5. Which JavaScript style? | B | Newer syntax (`let` / `const`, arrow functions) allowed in new and changed code; still no modules, no build step and no libraries. Existing code is not converted. |

Deployment was not asked separately: the evidence (opened from disk, hosting
out of scope) and Q1/Q4 together settle it as no deployment; done means merged
into `master` after `/done-check` PASS, and rollback means reverting the merge
commit.

## Unresolved uncertainty

- Branch `policies-and-done-check` (project rules and the done-check skill,
  commit `794cafc`) is not merged into `master` yet. This intent relies on both,
  and under the practice affirmed in Q1 Construction branches from `master`.
  The owner should decide whether to merge it into `master` before Construction
  starts; otherwise new work would branch from a `master` that lacks the project
  rules and `/done-check`. Not a practice question; flagged for the
  orchestrator.
