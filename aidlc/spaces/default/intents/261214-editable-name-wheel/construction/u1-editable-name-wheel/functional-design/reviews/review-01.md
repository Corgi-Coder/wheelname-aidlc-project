## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-13
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261214-editable-name-wheel/construction/u1-editable-name-wheel/functional-design/functional-spec.md > BR4.3, section 6 E1/E1b, section 7 "Return position" (traceability.json AC3.2.4 marked OK) | Returns are placed by sorting on the original `order` number. AC3.2.4 and story decision Q3 say a returning name goes back to its old position number, or to the end if the list is now shorter. These give different results. Example: Adam, Brett, Charlie, Derek; Brett taken off; user removes Adam; list is Charlie, Derek. The acceptance criterion puts Brett at position 2 (Charlie, Brett, Derek). BR4.3 sorts by order, giving Brett, Charlie, Derek. E1 shows the same thing: Brett lands before Charlie. The traceability file nevertheless says AC3.2.4 is fully covered, and the spec never admits the difference. | Decide which rule wins. Either change BR4.3 and E1/E1b to place a return at its old position number (end if the list is shorter), or keep the sort-by-order rule, record it as a deliberate change to AC3.2.4 and Q3, and reword that criterion upstream so the tests are written against one rule. In both cases add a worked example for the user-removed-name case and state the choice in section 7. | New |
| R-02 | Minor | functional-spec.md > BR2.3 | The label-fitting rule does not say how text width is measured (real measured width, or an estimate per character) or what "height" means (font size or line box). Test-first work needs a definition that can be checked, and the result differs between engines. AC2.1.3 (12 names of 20 characters, no overlap) depends on it. | Name the measurement method, for example the SVG `getComputedTextLength()` in the page and a fixed per-character estimate for pure-logic tests. Define height as the font size. | New |
| R-03 | Minor | functional-spec.md > W3 step 5, W4 step 2, section 4 (SAVE_BLOCKED, ALL_BACK, SOME_BACK) | The message line holds one message. The spec does not say what shows when ALL_BACK or SOME_BACK is set and the save that follows the spin fails. W4 (tick box) saves but says nothing about showing SAVE_BLOCKED on failure. The interaction spec says SAVE_BLOCKED is shown again after every failed save. | State the precedence at the end of a spin (SAVE_BLOCKED or the return message) and add the SAVE_BLOCKED step to W4 and W3 5a-5c. | New |
| R-04 | Minor | functional-spec.md > BR2.1, BR3.3; traceability.json AC2.2.1 | The wheel angle formula for the left pointer is given only in words. The target rotation relative to the slice centre is not written down (the sign: pointer at wheel angle 270 minus rotation). E5 states the result but not the formula. AC2.2.1 ("pointer on the left, pointing right") is mapped to functional-spec.md, which has no rule on the pointer shape, only the polygon in frontend-components.md. | Add one formula for the slice under the pointer at a given rotation, and point AC2.2.1 at frontend-components.md or add a pointer rule. | New |
| R-05 | Minor | functional-spec.md > BR1.1 | "20 characters" does not say whether characters are counted as UTF-16 units or code points. A name containing an emoji changes the result. | Say which count is used and give a test example. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| none run | The brief lists no validation tools and I ran none. | Traceability.json was checked by hand: 53 acceptance criteria listed, 52 mapped OK to a file, AC2.7.3 Deferred to build-and-test as stated. The AC3.2.4 mapping is the only one I found to be inaccurate (see the Major finding). |

### Summary

The state machine, locking with the 1.5 s settling, geometry, snapshot validity (BR5.3), the E2-E5 examples and the message texts are coherent and match the mockups and interaction spec, and the section 7 open points are settled. The one real problem is that the return-position rule (sort by original order) contradicts AC3.2.4 and the story's Q3 decision where the user has removed names. It needs a decision before tests are written. One Major and four Minor, so the verdict is READY, on the condition that the Major finding is resolved at the gate.
