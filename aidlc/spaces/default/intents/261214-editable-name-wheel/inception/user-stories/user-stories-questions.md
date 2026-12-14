# User Stories Plan and Questions

## Story Plan

- **Personas**: one primary persona, the person who runs the wheel and manages the list. A secondary persona, the people in the room whose names are on the wheel and who watch the result, is a viewer only.
- **Format**: "As a [persona], I want [goal], so that [benefit]", each story meeting INVEST (Independent, Negotiable, Valuable, Estimable, Small, Testable), with Given/When/Then acceptance criteria.
- **Priority**: each story gets a MoSCoW priority (Must Have / Should Have / Could Have / Won't Have), drawn from `requirements.md`.
- **Traceability**: every requirement (FR1-FR7, NFR1-NFR5) maps to at least one story.

The review of the requirements left four points open. Questions 2 to 5 settle them here so the acceptance criteria can be tested.

## Q1. [Product owner] How should the stories be grouped?

A. By feature: managing names, the wheel and spinning, removing the winner, remembering between visits (recommended: matches the requirement groups, so each story is easy to trace)
B. By the user's journey: first visit, setting up the list, spinning, coming back later
C. One story per requirement, with no grouping
X. Other (please specify)

[Answer]: A

## Q2. [Product owner] When removed winners come back, what if they would push the list past 12 names?

Example: you start with 12 names and 5 winners are taken off (7 left). You add 5 new names (back to 12), and 10 more winners are taken off (2 left). Now 15 names are waiting to come back, but the wheel holds at most 12.

A. Bring back only as many as fit up to 12, the ones taken off earliest first; the rest stay off and come back the next time (recommended)
B. Bring back none; keep the winner on the wheel and show "The wheel needs at least 2 names"
C. Bring them all back, even past 12 names, just this once
X. Other (please specify)

[Answer]: A

## Q3. [Product owner] Where does a name go when it comes back?

If you have edited, added or removed names since the winner was taken off, its old spot may no longer make sense.

A. Back at its old position number (if the list is now shorter, at the end); names that come back together keep their old order (recommended)
B. At the end of the list, in the order they were taken off
C. Straight after the name that was before it when it was taken off (at the start if that name is gone)
X. Other (please specify)

[Answer]: A

## Q4. [Designer] How should editing a name work?

A. Click a name in the list to edit it in place: Enter or clicking away saves, Escape cancels; if the new name is refused (empty or over 20 characters), the old name stays and a message says why (recommended)
B. An Edit button next to each name opens a small box with Save and Cancel buttons
X. Other (please specify)

[Answer]: A

## Q5. [Designer] Should the wheel be spinnable from the keyboard?

Everything else (adding, editing, removing, the tick box) works from the keyboard. Today the wheel itself only spins on a mouse click.

A. Yes: the wheel can be reached with Tab and spun with Enter or Space (recommended)
B. No: spinning stays mouse-only; keyboard spinning is out of scope
X. Other (please specify)

[Answer]: A
