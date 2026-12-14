# Functional Design Questions: u1-editable-name-wheel

The earlier stages left a few open points for this design (`unit-of-work.md`, Implementation notes). The technical ones are settled in the design without asking:
- which block owns each piece of state during a spin
- what a spin result carries
- the message codes

The four below change what you see, so they are yours to decide.

## Q1. When taken-off winners come back, where exactly does each one go?

Example: the list is Adam, Brett, Charlie, Derek, Eric. Brett wins and is taken off, then Derek. You then add Fiona and remove Adam yourself. The list is now Charlie, Eric, Fiona, and the names come back.

A. **Back in their original order**: every entry keeps its place in the order the list was built. A returning entry slots back in between the entries that were around it. In the example this gives Brett, Charlie, Derek, Eric, Fiona: Brett goes before Charlie, because Adam is gone; Derek goes between Charlie and Eric. With no edits in between, the list is exactly as it was before any winners were taken off (recommended).
B. **At their old position number**: each name goes back at the number it had when it was taken off, earliest taken off first, or at the end if the list is now shorter. Simpler, but after edits the order can drift. In the example: Charlie, Brett, Eric, Derek, Fiona.
X. Other (please specify)

[Answer]: A

## Q2. Should there be a limit on how many taken-off names can be waiting to come back?

Waiting names come back only when the wheel runs low. If you keep adding new names while winners are being taken off, the waiting list can keep growing.

A. **No limit**: every waiting name is kept and saved. When they come back, only as many as fit up to 12 return, earliest taken off first, and the rest keep waiting, as already agreed (recommended).
B. **Keep at most 12 waiting**: when a 13th would be added, the earliest-waiting one is dropped for good.
X. Other (please specify)

[Answer]: A

## Q3. If a name still doesn't fit on its slice at the smallest text size (12 names of 20 wide letters), what should the wheel do?

A. **Shorten it with "…" on the wheel only**: the full name stays in the list and in "Winner: <name>" (recommended).
B. **Let the text get smaller than 12 px** until it fits, down to 8 px, which is hard to read from a distance.
X. Other (please specify)

[Answer]: A

## Q4. With "Remove the winner" on, the spin lands on a winner who can't be removed because only 2 names are left and none are waiting. What happens at the stop?

A. **No pause**: the winner is highlighted as usual, and "The wheel needs at least 2 names" shows straight away. The list and the wheel are usable at once (recommended).
B. **The same 1.5 s pause as a removal**: the message appears after the pause.
X. Other (please specify)

[Answer]: A
