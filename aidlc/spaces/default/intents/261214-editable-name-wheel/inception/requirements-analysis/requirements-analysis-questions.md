# Requirements Analysis Questions

Your request already settles most of this change: names can be added, edited and removed (2 to 12), the list is remembered after a reload, the wheel can be spun again without reloading, the winner can optionally be removed, the arrow moves to the left, and only current desktop Chrome and Edge are supported. These questions cover the parts it leaves open.

## Q1. [Product owner] How should "remove the winner" work?

You asked for an option to remove the winner. It could be a setting that applies to every spin, or a choice you make after each spin.

A. A setting (a tick box such as "Remove the winner after each spin"): when it is on, the winner is taken off the list automatically when the wheel stops
B. A button shown after each spin (such as "Remove Charlie"): the winner is removed only when you press it
C. Both: the tick box for automatic removal, and the button for a one-off removal
X. Other (please specify)

[Answer]: A

## Q2. [Product owner] What list should the wheel start with the very first time?

The first time the page is opened (or if nothing was saved), there is no list yet.

A. The five current names: Adam, Brett, Charlie, Derek, Eric (recommended: the wheel works straight away)
B. An empty list with a message asking for at least 2 names
X. Other (please specify)

[Answer]: A

## Q3. [Product owner] Can two names on the wheel be the same?

For example, adding "Adam" when "Adam" is already on the list.

A. No: refuse an exact repeat, ignoring capital letters and spaces at the start or end ("adam " counts as "Adam"), with a message saying it is already on the list (recommended)
B. Yes: allow repeats; each one gets its own slice, so that name is more likely to win
X. Other (please specify)

[Answer]: B

## Q4. [Product owner] How long can a name be?

With 12 names, each slice is narrow, so long names may not fit.

A. Up to 20 characters (recommended: fits on a slice even with 12 names)
B. Up to 30 characters; long names are drawn smaller to fit
C. No limit; names too long to fit are cut short on the wheel with "…" but shown in full in the list and the winner text
X. Other (please specify)

[Answer]: A

## Q5. [Product owner] What happens when removing the winner would leave fewer than 2 names?

The wheel needs at least 2 names. With exactly 2 names left, removing the winner would leave 1.

A. The winner is not removed; a message says at least 2 names are needed (recommended)
B. The winner is removed, and spinning is turned off until another name is added
X. Other (please specify)

[Answer]: X. Reload the list from the session

## Q6. [Product owner] What should be remembered after a reload?

You asked for the list of names to be remembered.

A. Only the list of names
B. The list of names and the "remove the winner" setting (if there is one, see Q1)
C. The list, the setting, and the last winner shown
X. Other (please specify)

[Answer]: C

## Q7. [Designer] How do you start the next spin?

Today you click the wheel itself to spin it.

A. Click the wheel again, as now (recommended: nothing new to learn)
B. Click the wheel, or press a new "Spin" button
C. Only a new "Spin" button
X. Other (please specify)

[Answer]: A

## Q8. [Product owner] What does "reload the list from the session" mean exactly?

Your answer to Q5 was "Reload the list from the session". We read it as: when removing the winner would leave fewer than 2 names, the names removed as winners come back so the wheel can keep going. The open part is which list comes back.

A. The list as it was before winners started being removed: every name taken off as a winner comes back (names you added or edited yourself stay as they are)
B. The list as it was when the page was opened (this visit), undoing every change made since, including names you added, edited or removed yourself
C. The list as it was when the "remove the winner" tick box was last turned on
X. Other (please specify)

[Answer]: A
