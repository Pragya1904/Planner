# M1 test report

| Check | Result |
|-------|--------|
| Repeat options, end counts, repeat edits, short months | Pass |
| Streaks across month, year, leap day, daylight saving, midnight | Pass |
| Habits: empty, many, long title, edit, remove with and without history | Pass |
| Failed save is reported and undone | Pass |
| Text contrast (WCAG AA) on page, card, habit and night colours | Pass |
| Keyboard add and tick; no animation with reduced motion | Pass |
| End to end on laptop, iPad and phone sizes, with the M0 journeys | Pass |
| Owner tries it on the live site, after the look was reworked to match the reference | Pass |

M1 is tagged `v0.2.0`.

## Not covered
- iPad and phone sizes are emulated, not physical devices.
- No screen reader has been used.
- Changes made on another device appear after a reload.

## Behaviour to know
- Editing a habit's repeat applies from today; earlier days keep the old rule.
- Changing a target does not change days already recorded.
- A habit removed with history kept cannot yet be viewed or restored.
