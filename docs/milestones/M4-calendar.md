# M4 Calendar and day timeline (v0.5.0)

## What you get, following the video
- **Calendar page:** a week, Monday to Sunday, with hour rows, coloured event blocks, today highlighted, a line at the current time, and previous, next and Today buttons. On phones, one day at a time.
- **Events:** title, date, start and end, colour from the project palette. Click an empty slot to add, click a block to edit or delete. Also in Quick add.
- **Repeats:** the same choices as habits, ending never or after a number of times.
- **Day timeline card:** a sky that changes through the day, a sun at the current time, today's items as small cards, with "+" and "Open day".

## Suggested rules (please confirm or change)
- Habits that have a time appear on the calendar and timeline, and are still ticked in the Habits card.
- To-dos get an optional date and time; dated ones appear too and can be ticked there.
- A repeating event is edited or deleted as a whole series; single occurrences cannot be changed.
- Events start and end on the same day. No all-day events.
- Click to add and edit; no dragging blocks to move them.
- Events earn no XP. No Google Calendar sync.

## Design
- Repeat rules move from the habits feature to shared core code, so habits and events use the same ones.
- Features hand their timed items to the calendar through one shared contract, without importing each other.
- No Firebase rule changes.

## Task 1: Plan
- This plan.

## Task 2: Implement, one branch each
1. chore/pin-firebase-tools (stops a new release breaking builds, as happened in M3)
2. refactor/shared-repeat-rules
3. feat/events
4. feat/calendar-week
5. feat/day-timeline
6. feat/timed-habits-and-todos

## Task 3: Test
- Week, month, year and daylight saving edges; repeat endings; overlapping events; invalid times.
- All earlier tests, journeys on laptop, iPad and phone, and screenshots against the video.
