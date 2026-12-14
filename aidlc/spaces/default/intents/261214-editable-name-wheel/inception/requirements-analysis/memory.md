<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->

- 2026-12-14T03:29:24Z — read Q5's free-text "Reload the list from the session" as refilling the wheel with removed winners; confirmed with follow-up Q8 (A: only entries taken off as winners come back, in their original places).
- 2026-12-14T03:29:24Z — repeats allowed (Q3), so removal and highlight are per slice/entry, not per name; written into FR5.2 and FR6.2.

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->

- 2026-12-14T03:29:24Z — saved the removed-winner pool with the list (A3) rather than asking; without it a reload would make FR6.3 bring nothing back. Recorded as an assumption the owner can correct.

## Open questions
- 2026-12-14T03:29:24Z — browser storage for file:// pages in Chrome/Edge to be confirmed at design (A6); FR7.4 covers the failure case.
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
