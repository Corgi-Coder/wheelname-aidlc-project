# Discovered Rules

> Only hard constraints the project owner states go here. The owner stated one
> in the interview (Q4 = A, "I want that as a hard rule").
>
> Already in force in `aidlc/spaces/default/memory/project.md` (affirmed
> 2026-12-13), and therefore not repeated as new rules:
> - Forbidden: no library or framework without asking the project owner first
>   and getting a yes.
> - Mandated: the app stays runnable by double-clicking `index.html`, with no
>   network, server, build step or install.
> - Mandated: a test is added or updated for each added or changed
>   requirement, the existing tests keep passing, and an existing test changes
>   only when the requirement it covers has changed.
> - Mandated: names typed by a user are treated as plain text, never as HTML,
>   code or part of a CSS selector.

## Mandated

- ALWAYS run /done-check and get PASS (with any by-hand checks done by a person) before merging work into master

## Forbidden

None.
