# Refined Mockups: Editable Name Wheel

Inputs:
- `stories.md` (US1.1-US4.3) and `requirements.md` (FR1-FR7, NFR1-NFR5).
- There are no rough mockups: the classic plan has no Ideation phase, so `wireframes.md` and `user-flow.md` do not exist, and these designs start from the stories.
- The existing page `index.html` sets the visual language: a dark theme, a 420 px wheel in a rounded panel, a yellow pointer and yellow result text.

Design decisions from this stage's questions (`refined-mockups-questions.md`). Tags [RM-Q1] to [RM-Q4] point there, to keep them apart from the requirements and User Stories questions:
- **[RM-Q1]** The list sits to the right of the wheel, in the same panel.
- **[RM-Q2]** One message line sits under the list. A new message replaces the old one, and it clears at the next spin or the next successful change to the list.
- **[RM-Q3]** With "Remove the winner" on, the winner is highlighted for 1.5 s, then the wheel redraws without that slice. The winner text stays.
- **[RM-Q4]** Each row has a × button for removing that name.

## Screen 1: Main page, idle (first visit)

Covers US4.2, US2.1, US2.2, US1.1-US1.3 and US3.1.

```
                                   Name Wheel
                 Click the wheel or press Enter on it to spin.

  +---------------------------------------------------------------------------+
  |                                                                           |
  |          .-~~~~~~~-.                       Names (5 of 2-12)              |
  |       .´  Adam  |   `.                     +-----------------------+---+  |
  |      /    \     | Brett \                  | Adam                  | × |  |
  |  ▶  |  Eric  ---o---     |                 | Brett                 | × |  |
  |      \     /    |Charlie/                  | Charlie               | × |  |
  |       `. Derek  |    .´                    | Derek                 | × |  |
  |          `-.___.-´                         | Eric                  | × |  |
  |                                            +-----------------------+---+  |
  |   (wheel 420 × 420, pointer on the left)   +-----------------------+-----+|
  |                                            | Type a name…          | Add ||
  |                                            +-----------------------+-----+|
  |                                            [ ] Remove the winner after    |
  |                                                each spin                  |
  |                                                                           |
  |                                            (message line: empty)          |
  |                                                                           |
  |                       (result line: empty)                                |
  +---------------------------------------------------------------------------+
```

- **Layout**: one panel holding two columns: the wheel (left, 420 px) and the list column (right, 280 px wide), with 32 px between them [RM-Q1]. The result line spans the panel under both columns, centred under the wheel as today. The panel is about 800 px wide and fits a 1024 px desktop window. Mobile is out of scope.
- **Pointer**: a yellow triangle outside the rim at 9 o'clock, pointing right (US2.2). It does not move.
- **Slices**: n equal slices, labelled clockwise in list order. Slice 1 starts with its centre line at the pointer, so on first load "Adam" sits under the pointer, as the top slice did before.
- **Labels**: written along each slice's centre line, starting at the rim and reading towards the hub, so the name at the left pointer reads left to right (FR5.3; changed 2026-12-14 at the owner's request, the original design read from the hub outwards and was upside down at the pointer). The font size is the largest size from 24 px down to 12 px at which the longest label fits in 120 px of radius (between the hub and 30 px inside the rim, so the pointer never covers a name: FR2.5, changed 2026-12-14 from 140 px of radius) and within the slice's width at that radius (US2.1 AC2.1.3).
- **Heading count**: "Names (5 of 2-12)" shows how many names there are and the limits.
- **Hint text**: "Click the wheel or press Enter on it to spin." This replaces "Reload the page to spin again".

## Screen 2: Spinning

Covers US2.3, US1.5 and US2.5.

```
  |      (wheel turning clockwise)              Names (5 of 2-12)             |
  |                                            | Adam   (greyed)       | × |  |
  |  ▶  ...                                    | Brett  (greyed)       | × |  |
  |                                            ...                            |
  |                                            | Type a name… (greyed) | Add | |
  |                                            [ ] Remove the winner (greyed) |
  |                       (result line: empty)                                |
```

- The previous winner text, the highlight and any message are cleared the moment the spin starts (FR3.4, [RM-Q2]).
- The name buttons, the × buttons, the input, the Add button and the tick box are all disabled and shown at 50 % opacity (FR1.9). Clicks and keys on the wheel are ignored (FR3.2).
- The cursor over the wheel is the default arrow while it spins, and a pointer hand when a spin can start.

## Screen 3: Stopped, "Remove the winner" off

Covers US2.5.

```
  |   (other slices dimmed to 35 %)            Names (5 of 2-12)              |
  |  ▶  [ Charlie slice: yellow 8 px outline + glow ]                         |
  |                                            (list usable again)            |
  |                      Winner: Charlie                                      |
```

- This works as today: the winning slice gets the yellow outline and glow, and the others are dimmed. With repeated names, only the slice under the pointer is highlighted.
- The list and the tick box become usable again at once.

## Screen 4: Stopped, "Remove the winner" on

Covers US3.1 and [RM-Q3].

1. **At the stop (0 to 1.5 s):** the same as Screen 3. The winning slice is highlighted, "Winner: Charlie" is shown, and the list still shows Charlie. The controls stay disabled, and spin clicks are still ignored.
2. **At 1.5 s:** the wheel redraws with n − 1 equal slices, and Charlie's row leaves the list. Nothing is highlighted any more, and "Winner: Charlie" stays. The controls become usable, and the wheel can be spun.
3. **If the names come back instead (US3.2):** the winner is not removed. At 1.5 s the wheel redraws with the returned names, in their places, and the message line shows the message for that case (see "Messages" below).

The wheel's angle after the redraw is kept as it is. The next spin starts from there (FR3.3).

## Screen 5: Editing a name in place

Covers US1.2 and [US-Q4].

```
  |                                            | Adam                  | × |  |
  |                                            |[Brettt_______________]| × |  |  ← text field, focused, text selected
  |                                            | Charlie               | × |  |
```

- Clicking a name, or pressing Enter or Space on it, turns that row into a text field holding the name, with all of its text selected.
- **Enter** or clicking or tabbing away saves the change. The wheel label updates within 100 ms.
- **Escape** cancels: the row shows the old name again.
- **A refused edit** (empty, or over 20 characters):
  - On Enter, the field stays open with what was typed, and the message line says why. The list and the wheel keep the old name. The user can fix the text or press Escape.
  - On clicking or tabbing away, the edit is cancelled: the old name comes back, and the message line says why.
  - This settles R-04 from the User Stories review. The typed text stays in the box for correction, as FR1.6 asks, while the list keeps the old name, as [US-Q4] asks.
- Editing a name to match another name is allowed (FR1.7).

## Screen 6: Adding, and the limits

Covers US1.1 and US1.3.

- Typing in the box and pressing **Enter** or clicking **Add** adds the name to the end of the list. The box empties, and focus stays in it, ready for the next name.
- **At 12 names**:
  - The input and the Add button stay enabled, so the limit is explained rather than silently blocked.
  - Adding shows "The wheel holds at most 12 names". What was typed stays in the box.
  - The heading reads "Names (12 of 2-12)".
- **At 2 names**:
  - The × buttons stay enabled.
  - Pressing one shows "The wheel needs at least 2 names", and nothing is removed.

## Screen 7: After a reload

Covers US4.1 and US4.3.

- The saved list, the saved tick box setting and "Winner: <last winner>" are shown. No slice is highlighted (FR7.5).
- If the saved data could not be read, the five starting names are shown, and the message line reads "Your saved list could not be loaded, so the starting names are back".
- If the browser blocks saving, the wheel works, and the message line reads "This browser is not saving, so changes will not be remembered". Because messages clear on the next change [RM-Q2], this message is shown again after every change that fails to save. It stays visible for as long as saving fails.

## Messages

All messages appear in the one message line under the list [RM-Q2]. The wording is fixed so that the tests can match it exactly. This settles R-01 and R-08 from the User Stories review.

| When | Text | Source |
|---|---|---|
| Add at 12 names | The wheel holds at most 12 names | FR1.5 |
| Remove at 2 names, or the winner can't be removed and none are waiting | The wheel needs at least 2 names | FR1.5, FR6.4 |
| Add or edit with an empty or spaces-only name | Type a name first | FR1.6 [RM-design] |
| Add or edit with more than 20 characters | Names can be up to 20 characters | FR1.6 [RM-design] |
| Every waiting name came back | All names are back on the wheel | FR6.3 |
| Some waiting names came back (12-name limit) | N names are back on the wheel; M are still waiting | [US-Q2] [RM-design] |
| Saved data unreadable at load | Your saved list could not be loaded, so the starting names are back | FR7.3 [RM-design] |
| Saving blocked | This browser is not saving, so changes will not be remembered | FR7.4 [RM-design] |

In the partial-return message, N and M are numbers. "1 name is"/"1 is" is used when the number is one.

## Story-to-screen map

| Story | Screen(s) |
|---|---|
| US1.1 Add a name | 1, 6 |
| US1.2 Edit in place | 5 |
| US1.3 Remove a name | 1, 6 |
| US1.4 Plain-text names | all (see `interaction-spec.md`, Rendering names) |
| US1.5 List locked while spinning | 2, 4 |
| US2.1 Wheel matches list | 1 |
| US2.2 Pointer on the left | 1 |
| US2.3 Spin again | 2, 3 |
| US2.4 Fair pick | 2, 3 (pointer lands at least 5° inside a slice) |
| US2.5 See who won | 3 |
| US2.6 Keyboard spin | 1 (wheel focus ring), `interaction-spec.md` |
| US2.7 Double-click, Chrome and Edge | all (no new files or libraries) |
| US3.1 Remove the winner | 4 |
| US3.2 Winners come back | 4 step 3, Messages |
| US4.1 Remembered after reload | 7 |
| US4.2 First visit | 1 |
| US4.3 Damaged or blocked saving | 7, Messages |

## Sources

- Initial description: [desc] (left pointer for readability; add, edit, remove; spin again; remove the winner; remember the list)
- Workflow-selected scope: classic [scope] (no rough mockups)
- `stories.md`, `requirements.md`, `team-practices.md`, current `index.html`
- This stage's questions: [RM-Q1] to [RM-Q4]. User Stories questions: [US-Q2], [US-Q4]
- [RM-design]: wording and timing chosen in this stage, listed in `interaction-spec.md` under Design decisions for the person to confirm at approval
