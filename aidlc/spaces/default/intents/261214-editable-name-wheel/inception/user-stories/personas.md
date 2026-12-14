# Personas

Drawn from `requirements.md` (Intent Analysis) and the current app described in `business-overview.md`: a single user at a desktop browser, with no accounts.

## P1. Sam the Organiser (primary)

- **Role**: runs the wheel on their own computer, for example to pick who goes next in a team meeting, a classroom or a game night.
- **Goals**:
  - Keep the wheel's list matching the people actually present, without touching any code.
  - Pick fairly and repeatedly in one sitting, optionally so that nobody is picked twice until everyone has had a turn.
  - Open the page next time and find the same list ready.
- **Pain points (with today's app)**:
  - The five names are fixed in the file.
  - Every pick needs a page reload.
  - Nothing is remembered between visits.
- **Tech comfort**: medium. Double-clicks a file, types names, uses mouse and keyboard.
- **Frequency**: a few times a week, several spins per session.
- **Browser**: current desktop Chrome or Edge.

## P2. The Participants (secondary, viewers only)

- **Role**: the people whose names are on the wheel, watching the shared screen.
- **Goals**: see clearly and quickly who was picked, and trust that the pick was fair.
- **Pain points**: a pointer or result that is hard to read from across a room. The request moves the arrow to the left for readability [desc].
- **Interaction**: none; they only watch.

## Priority

P1 is the only persona who acts, so every story is written for P1. P2's needs (a readable result, a fair pick) appear as benefits and acceptance criteria in the wheel and result stories (US2.x).
