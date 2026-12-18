# M2 Gamification (v0.3.0), plan for approval

## What you get, following the video
- **XP:** earned by doing things, with a "+10 XP" float on the habit tile and today's total.
- **Levels:** each needs a bit more XP than the last; shown in the sidebar and on the tree card.
- **Forest card:** your tree grows from sapling to full blossom as you level up, with an XP bar.
- **Trophies:** unlocked with a pop-up, for example first habit, 7 and 30 day streaks, level 10.
- **Consistency grid:** the last 38 weeks, darker the more of that day's habits you completed.
- Each card is added to the dashboard; a small Trophies page lists locked and unlocked ones.

## Proposed XP
- Habit completed: 10. All of the day's habits: 20 more. Water target met: 10. To-do finished: 5.
- Unticking takes the XP back, so it cannot be farmed by ticking repeatedly.

## Design
- Habits, water and to-dos write to one shared activity record; gamification only reads it.
- XP, levels and trophies are calculated from that record, so they cannot drift out of step.
- XP and trophy rules are Strategies, so adding a trophy means adding one definition.
- What you already logged in M1 is counted; to-dos deleted earlier cannot be.
- Stays within the free database limits; no console or rule changes.

## Task 2: Implement, one branch each
1. feat/activity-record
2. feat/xp-and-levels
3. feat/forest
4. feat/trophies
5. feat/consistency

## Task 3: Test
- XP: earn, undo, repeat ticking, level boundaries, backfill run twice.
- Trophies: unlock once only, stays unlocked. Grid: days with no habits, year ends, leap day.
- End to end on laptop, iPad and phone sizes, then all M0 and M1 tests again.
- Screenshots compared with the video before you try it.

## Questions for you (suggestion in brackets)
1. Are the XP values right? [Yes]
2. If you delete a habit and its history, do you lose the XP it earned? [Keep the XP]
3. Add a ▶ timer for minutes habits, as in the video? [Yes, as a sixth branch]
