<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->
- 2026-12-14T04:55:00Z — ui Unit, so no entities.md or rules.md; shapes and BR rules live in functional-spec.md, and traceability targets name the file
- 2026-12-14T04:55:00Z — "original order" implemented as a per-entry order number; the list is always sorted by it because there is no reorder feature
- 2026-12-14T04:55:00Z — AC2.7.3 (Chrome and Edge behave the same) deferred to Build and Test: it is a by-hand cross-browser check, not a design rule

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->
- 2026-12-14T05:10:00Z — the review flagged that the return rule (original order) contradicted AC3.2.4 (old position number); the owner chose original order, so AC3.2.4 in stories.md was reworded to match
- 2026-12-14T05:10:00Z — review minors fixed: code-point counting (BR1.1), pointer formula and shape (BR2.1), label measurement (BR2.3), SAVE_BLOCKED precedence including the tick box (BR5.4, W4)

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
