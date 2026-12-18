# M1 Dashboard (v0.2.0), plan for approval

## What you get
- **Layout:** scenery banner across the top, then habits, water and to-dos cards. One column on phones.
- **Scenery:** our own flat artwork for morning, afternoon, evening and night, with a greeting and date.
- **Flowers:** one per habit, in the habit's colour; it blooms when that habit is done today.
- **Celebration:** a short animation on completing a habit, a bigger one when all are done.
- **Habits:** add, edit, remove any number; title, emoji, random palette colour.
- **Habit types:** tick, count (such as 20 pages) or minutes (entered by hand).
- **Streaks:** days in a row completed. An unfinished today does not break it until midnight.
- **Water:** animated glass, add or remove a glass, target 8, editable.
- **To-dos:** add, tick, delete. Unfinished ones carry over; finished ones drop off next day.
- **Quick add:** button, or Cmd/Ctrl+K, to add a habit or to-do.
- XP, tree and trophies are M2.

## Design
- Features stay independent: habits publishes today's progress to a shared store that the scenery reads.
- Streak rules are a Strategy; dates use your browser's local day.
- Data: habits, one log document per day, to-dos and settings under your user.
- Screen updates immediately and saves in the background; a failed save is shown.
- Feature code loads on demand.

## Task 2: Implement, one branch each
1. feat/dashboard-layout
2. feat/habits
3. feat/streaks
4. feat/water
5. feat/todos
6. feat/quick-add
7. feat/scenery-and-celebrations

## Task 3: Test
- Streaks: first day, missed day, month and year ends, leap day, daylight saving changes, midnight.
- Habits: empty list, many habits, long titles, edit and remove, save failure.
- End to end on laptop, iPad and phone sizes, then the whole M0 suite again.
- Reduced motion, keyboard use, colour contrast.
- You try it on the live site before v0.2.0 is tagged.

## Questions for you (suggestion in brackets)
1. Do all habits repeat daily, or do some need chosen weekdays? [Daily only for now]
2. Removing a habit: delete its history too? [Yes, after a confirmation]
3. Water target: 8 glasses? [Yes, editable]
