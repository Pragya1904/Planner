# Meal XP (small addition to M3, v0.4.1)

## What you get
- Each meal you log has four yes/no answers. No counts or measurements.
- Protein +5, fibre +5, carbs +5 if yes, 0 if no.
- Home cooked +5, outside food -5.
- A balanced home-cooked meal earns 20; an outside meal with none of the three earns -5.
- Each meal in the list shows its answers and XP. This replaces "meals earn nothing".

## Rules
- You choose how many meals a day earn XP: 1, 2 or 3 (starts at 3, never more).
- Extra meals can still be logged but earn and lose nothing; the first ones by time count.
- Outside food can reduce XP earned from other things that day, but a day never goes below 0.
- Meals already logged have no answers, so they stay at 0 XP.
- Logging or deleting a meal for an earlier date updates that day's meal XP.
- A trophy already unlocked stays, even if XP later drops.

## Task 1: Plan
- This plan; on approval, update the requirements document.

## Task 2: Implement (branch feat/meal-xp)
- Four yes/no choices on the meal form, all of which must be answered before saving.
- A meal limit setting on the Health page, saved with the step target.
- One scoring function in the health feature; the activity record stores the day's meal total.
- No Firebase rule changes.

## Task 3: Test
- Every answer combination, the chosen meal limit and the cap of 3, the 0 floor, delete, past dates, old meals.
- Level and trophies after XP goes down.
- All earlier tests, plus the meal journey on laptop, iPad and phone.
