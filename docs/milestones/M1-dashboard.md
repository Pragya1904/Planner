# M1 Dashboard (v0.2.0), plan for approval

## What you get
- **Layout:** scenery banner across the top, then habits, water and to-dos cards. One column on phones.
- **Scenery:** our own flat artwork for morning, afternoon, evening and night, with a greeting and date.
- **Flowers:** one per habit, in the habit's colour; it blooms when that habit is done today.
- **Celebration:** a short animation on completing a habit, a bigger one when all are done.
- **Habits:** add, edit, remove any number; title, emoji, random palette colour.
- **Habit types:** tick, count (such as 20 pages) or minutes (entered by hand).
- **Repeat:** daily, chosen weekdays, every N days, weeks or months, or X times a week.
- **Time:** an optional time of day per habit, used to show and order it. It does not send reminders.
- **Ends:** never, or after a set number of scheduled repeats; then the habit shows as completed.
- **Streaks:** scheduled repeats completed in a row (for X times a week, weeks in a row). Days off do not
  break a streak, and today does not break it until midnight.
- **Remove:** asks whether to delete past history too, or keep it.
- **Water:** animated glass, add or remove a glass, target 8, editable.
- **To-dos:** add, tick, delete. Unfinished ones carry over; finished ones drop off next day.
- **Quick add:** button, or Cmd/Ctrl+K, to add a habit or to-do.
- XP, tree and trophies are M2.

## Design
- Features stay independent: habits publishes today's progress to a shared store that the scenery reads.
- Repeat and streak rules are Strategies; dates use your browser's local day.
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
- Repeats: every option, days off, end count reached, editing a habit's repeat, months without a 31st.
- Streaks: first day, missed day, month and year ends, leap day, daylight saving changes, midnight.
- Habits: empty list, many habits, long titles, edit and remove, save failure.
- End to end on laptop, iPad and phone sizes, then the whole M0 suite again.
- Reduced motion, keyboard use, colour contrast.
- You try it on the live site before v0.2.0 is tagged.

## Decided
- Repeats are customisable as above.
- Removing a habit asks what to do with its history.
- Water target starts at 8 glasses and you can change it.

## To confirm
- A kept history stays in your data and consistency records; the habit leaves the dashboard.
- "Time" is for display only. Reminders would need notifications, which v1.0 excludes.
