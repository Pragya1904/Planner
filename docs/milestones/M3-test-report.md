# M3 test report

| Check | Result |
|-------|--------|
| Sleep: moon and slider, limits, midnight and year end, last 7 nights | Pass (unit) |
| Mood: one check-in per day; energy alone earns nothing | Pass (unit) |
| Journal: saved on leaving a field; XP taken back when emptied; month layout with leap years | Pass (unit) |
| Breathing: finish, pause, resume, stop | Pass (unit) |
| Breathing: leaving the page discards the session | End to end |
| Steps: target met and unmet, corrections, history across month and year ends | Pass (unit) |
| Meals: log, delete, empty note ignored | Pass (unit) |
| Steps card at most 10% of the screen (laptop 2.0%, iPad 2.2%, phone 7.4%) | Pass |
| Saved data survives a reload; no sideways scrolling; earlier journeys | End to end (GitHub Actions) |
| Owner tries it on the live site | Pending |

## Found and fixed during testing
- On phones the navigation, now five links, stretched the page wider than the screen. The links are now
  icons with short labels, and the overflow check compares against the device width so it can see this.
- Cards were reordered so that laptop rows line up.
- At iPad width, wide cards added a squashed second column. Cards now span two columns only when two fit.

## Not covered
- iPad and phone sizes are emulated, not physical devices.
- No screen reader testing.

## Behaviour to know
- Journal text is saved when you leave a field, press Save or leave the page.
- Earlier days of steps can be corrected on the Health page. XP already earned for a past day is kept.
- A breathing session is discarded if you leave the Today page.
