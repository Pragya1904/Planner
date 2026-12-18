# M3 Health and wellbeing (v0.4.0), plan for approval

## What you get, following the video
- **Sleep card:** night sky, drag the moon to set hours, last 7 days, "Well rested" message.
- **Mood card:** five faces and an energy slider, "How do you feel?".
- **Breathe card:** a calm circle that guides breathing for 1, 3 or 5 minutes.
- **Journal page:** today's mood, three good things, free text, a mood calendar and recent entries.
- **Health and Nutrition page:** steps with history, and a simple meal log (meal, time, note).
- **Steps card:** small, at most 10% of the screen, with today's steps and manual entry.

## Steps sync from Google Health
- We start with a short trial: can a web page read your phone's steps from the Google Health API, free?
- If yes: sync at most twice a day, reconnecting about weekly. If no: steps stay manual and I tell you why.
- For the trial you create a Google sign-in client in Google Cloud; I will give the exact steps.

## Proposed XP
- Step target met 10, journal entry 10, mood 5, sleep logged 5, breathing session 5. Meals earn nothing.

## Design
- One folder per feature (sleep, mood, journal, breathing, health), as before.
- The steps source sits behind an adapter, so manual and Google sources are interchangeable.
- Same activity record, so XP, trophies and the tree pick these up. No rule changes in Firebase.

## Task 2: Implement, one branch each
1. feat/sleep
2. feat/mood
3. feat/journal
4. feat/breathing
5. feat/health-steps-and-meals
6. spike/google-health, then feat/steps-sync if the trial works

## Task 3: Test
- Sleep across midnight and limits; one mood and journal entry per day; breathing pause and leave.
- Steps: manual against synced values, twice-a-day limit, expired or refused access.
- End to end on laptop, iPad and phone sizes, then all earlier tests; screenshots against the video.

## Questions for you (suggestion in brackets)
1. Daily step target? [8,000, editable]
2. Sleep target? [8 hours, editable]
3. If you type steps and a sync also returns some, which wins? [The larger number]
4. Are the XP values right? [Yes]
5. Should cards 1 to 5 go live before the Google trial? [Yes, so the trial cannot delay them]
