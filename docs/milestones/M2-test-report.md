# M2 test report

| Check | Result |
|-------|--------|
| XP earned once, taken back on untick, kept for deleted habits | Pass |
| Level boundaries and tree stages | Pass |
| Backfill of M1 history, safe to repeat | Pass (unit tests) |
| Trophies unlock once and are stored | Pass |
| Consistency grid: empty days, year end, leap day | Pass |
| Timer: whole minutes, pause, reopen, next day, manual edit | Pass |
| End to end on laptop, iPad and phone sizes, with M0 and M1 journeys | Pass |
| Owner tries it on the live site | **Pending** |

M2 is tagged `v0.3.0` after the pending check passes.

## Not covered
- Backfill has not been run against your real data.
- iPad and phone sizes are emulated, not physical devices.

## Behaviour to know
- XP, streaks and the grid update when the Today page is open.
- Deleting a to-do or a habit keeps the XP already earned.
- Unticking takes XP back, but a trophy already unlocked stays.
- The timer counts whole minutes; pausing drops any part minute. It keeps counting if the page is closed,
  until the end of that day.
