# Refined Mockups Questions

There are no rough mockups for this piece of work: the classic plan has no Ideation phase, so these designs start from `stories.md` and `requirements.md`. The existing page (`index.html`) sets the look: a dark theme, a 420 px wheel in a rounded panel, and a yellow result line.

Already settled elsewhere, so not asked again:
- Desktop only; mobile layout is out of scope, so there are no small-screen breakpoints.
- Accessibility: keyboard use throughout (NFR5, US2.6), with WCAG 2.1 AA contrast as the target.
- Editing is in place (Q4 of User Stories), and the wheel is spun with a click or with Enter or Space.

## Q1. Where should the list of names sit?

A. To the right of the wheel, in the same panel, keeping the left-hand pointer clear (recommended)
B. Below the wheel and the result line
C. In a panel that slides out from a "Names" button
X. Other (please specify)

[Answer]: A

## Q2. How should messages (limits, refused names, names coming back, saving problems) appear?

A. One message line under the list. A new message replaces the old one, and it clears at the next spin or the next successful change to the list (recommended)
B. A small pop-up in the corner that fades after 4 seconds
C. Each message stays until you close it with an × button
X. Other (please specify)

[Answer]: A

## Q3. When "Remove the winner" is on, what should you see when the wheel stops?

A. The winner's slice is highlighted and "Winner: <name>" is shown for 1.5 seconds; then the wheel redraws without that slice and the list updates, while the winner text stays (recommended)
B. The winner stays highlighted on the wheel until you click to spin again; the slice is removed as the next spin starts
C. The slice is removed at once with no highlight; only the "Winner: <name>" text shows who won
X. Other (please specify)

[Answer]: A

## Q4. How is a name removed from the list?

A. A small × button at the end of each row, which can be reached with Tab and pressed with Enter or Space (recommended)
B. Clearing the name while editing it and pressing Enter
C. Both of the above
X. Other (please specify)

[Answer]: A
