# M3 Health and wellbeing (v0.4.0), plan for approval

## What you get, following the video
- **Sleep card:** night sky, drag the moon to set hours, last 7 days, "Well rested" message.
- **Mood card:** five faces and an energy slider, "How do you feel?".
- **Breathe card:** a calm circle that guides breathing for 1, 3 or 5 minutes.
- **Journal page:** today's mood, three good things, free text, a mood calendar and recent entries.
- **Health and Nutrition page:** steps with history, and a simple meal log (meal, time, note).
- **Steps card:** small, at most 10% of the screen, with today's steps and manual entry.

## XP
- Step target met 10, journal entry 10, mood 5, sleep logged 5, breathing session 5. Meals earn nothing.

## Design
- One folder per feature (sleep, mood, journal, breathing, health), as before.
- Steps are typed in by hand. Google Health sync is out of scope.
- Same activity record, so XP, trophies and the tree pick these up. No rule changes in Firebase.

## Task 2: Implement, one branch each
1. feat/sleep
2. feat/mood
3. feat/journal
4. feat/breathing
5. feat/health-steps-and-meals

## Task 3: Test
- Sleep across midnight and limits; one mood and journal entry per day; breathing pause and leave.
- Steps: target met and unmet, corrections, history across month and year ends.
- End to end on laptop, iPad and phone sizes, then all earlier tests; screenshots against the video.

## Decided
- Daily step target 10,000, editable.
- Sleep target 8 hours, editable (suggested default).
- XP values as above (suggested).
- If step syncing is ever added, the larger of the typed and synced numbers wins.
