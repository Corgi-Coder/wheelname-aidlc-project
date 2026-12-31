# Name Wheel

**[Try it live](https://corgi-coder.github.io/wheelname-aidlc-project/)** (desktop Chrome or Edge)

A spinning wheel that picks a name at random. It's a small app built to learn
**AI-DLC** (the AI-Driven Development Life Cycle), with the full decision trail
included.

The app is deliberately simple. The interesting part is how it was built: every
requirement, design decision, review and approval is in this repository.

All the tests passed, but the winning name landed upside down. The AI had noticed
and buried it in a report instead of asking. That led to a
[new policy](aidlc/spaces/default/memory/project.md) and
[a check](.claude/skills/done-check/SKILL.md) that won't pass until a person has
looked.

![The Name Wheel app, with five names on the wheel and an editable list beside it](docs/screenshot.png)

## Try it

[Open the live version](https://corgi-coder.github.io/wheelname-aidlc-project/),
or run your own copy:

1. Download the project: **Code → Download ZIP**, then unzip it. Or clone it.
2. Double-click `index.html`.

There is nothing to install, and it works offline. It supports current desktop
versions of Chrome and Edge.

## What it does

- Spin by clicking the wheel, or with Enter or Space. Every slice has an equal
  chance of winning.
- Add, edit and remove names, from 2 to 12. The same name can appear twice.
- Tick **Remove the winner after each spin** to draw names one at a time. When
  too few are left, the removed names come back.
- Your list, setting and last winner are remembered after a reload. They are
  saved only in your own browser and never sent anywhere.

## Run the tests

Open `index.html` with `?test` added to the end of its address, for example:

```text
file:///C:/path/to/project/index.html?test
```

The results appear at the bottom of the page, ending in `ALL TESTS PASSED`. The
tests use a small hand-written runner, so they need no tools either.

## How it was built

In AI-DLC, the AI does the drafting and a person makes the decisions. At each
stage the AI asks questions, writes a document or code, and stops at a **gate**
for approval. This project used
[awslabs/aidlc-workflows](https://github.com/awslabs/aidlc-workflows) with
[Claude Code](https://claude.com/claude-code), which wrote the code.

| Step | Process | Result |
|---|---|---|
| 1 | `express`, a light process | Five fixed names and one spin per page load |
| 2 | Policies and a custom skill | Standing rules, plus a "Definition of Done" check |
| 3 | `classic`, a fuller process | Editable names, saving, repeat spins and winner removal |
| 4 | Retrospective | A new policy and a stricter check |

## Follow the decision trail

| To see | Look at |
|---|---|
| The rules the AI must follow | [Project policies](aidlc/spaces/default/memory/project.md) and [team practices](aidlc/spaces/default/memory/team.md) |
| What the app must do | [Requirements](aidlc/spaces/default/intents/261214-editable-name-wheel/inception/requirements-analysis/requirements.md) and [user stories](aidlc/spaces/default/intents/261214-editable-name-wheel/inception/user-stories/stories.md) |
| Why it was designed this way | [Architecture Decision Records](aidlc/spaces/default/intents/261214-editable-name-wheel/inception/domain-design/decisions.md) |
| How it should look | [Mockups](aidlc/spaces/default/intents/261214-editable-name-wheel/inception/refined-mockups/mockups.md) |
| What was built and tested | [Code summary](aidlc/spaces/default/intents/261214-editable-name-wheel/construction/u1-editable-name-wheel/code-generation/code-summary.md) and [test results](aidlc/spaces/default/intents/261214-editable-name-wheel/construction/build-and-test/test-results.md) |
| How "done" is checked | [The `/done-check` skill](.claude/skills/done-check/SKILL.md) |
| Every question, answer and approval | [Audit log](aidlc/spaces/default/intents/261214-editable-name-wheel/audit) |
| The first, simpler version | [Its requirements](aidlc/spaces/default/intents/261213-name-wheel/inception/requirements-analysis/requirements.md) |

These documents record what was known at the time, so some describe behaviour
that changed later. The requirements are the current version.

## What's in the repository

| Path | What it is |
|---|---|
| `index.html` | The whole app: page, styles and code |
| `tests/` | The tests, loaded only with `?test` |
| `aidlc/` | Policies and the record of each piece of work |
| `.claude/` | The AI-DLC framework files, plus the `done-check` skill |
| `docs/` | The screenshot above |

Only `index.html` is needed to use the app.
