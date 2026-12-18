# Requirements (v0.4, awaiting approval)

Once approved this is frozen. Later changes go through a pull request that edits this file.
Source: a screen recording of a planner demo, reviewed frame by frame (audio not used).
Detailed behaviour and acceptance criteria are agreed in each milestone's plan.

## Decisions
- D1 Sign-in is limited to the owner at first; the data model supports more users.
- D2 All features ship in v1.0, in milestone order. The dashboard, gamification and visuals
  have top priority, finance the lowest.
- D3 The repository is public. Personal data lives only in the database.
- D4 Firebase Authentication and Cloud Firestore, free Spark plan.
- D5 Currency AUD, week starts Monday.
- D6 Working name "Planner". "Gym" is a habit; no detailed workout log.
- D7 Python for any project scripts. The web app itself is TypeScript.

## Functional requirements
Every milestone also delivers the dashboard card for its features.

| ID | Requirement | Milestone |
|----|-------------|-----------|
| F01 | Google sign-in and sign-out | M0 |
| F02 | App shell: collapsible sidebar, routing, Settings | M0 |
| F03 | Dashboard (Today): responsive card grid that features plug into, greeting | M1 |
| F04 | Animated scenery by time of day, a flower per habit, check-off celebrations | M1 |
| F05 | Habits: add, edit and remove any number; title and emoji chosen by you; colour picked at random from the [project palette](design.md); count or time target; customisable repeat, time of day and number of repeats | M1 |
| F06 | A streak per habit, added and removed with it | M1 |
| F07 | Water tracker with animated glass and daily target | M1 |
| F08 | To-dos | M1 |
| F09 | Quick add from anywhere, with keyboard shortcut | M1 |
| F10 | XP and levels | M2 |
| F11 | Growing tree and trophies | M2 |
| F12 | Consistency grid | M2 |
| F13 | Health and Nutrition section: daily steps with target and history, manual entry; its dashboard card covers at most 10% of the screen | M3 |
| F14 | Steps sync from the Google Health API, at most 2 syncs a day, only while free | M3 |
| F15 | Nutrition: a simple meal log | M3 |
| F16 | Sleep log with animated dial and weekly view | M3 |
| F17 | Mood and energy check-in, mood history | M3 |
| F18 | Journal: three good things, free text | M3 |
| F19 | Breathing timer (1, 3, 5 minutes) | M3 |
| F20 | Calendar week view with events; day timeline on the dashboard | M4 |
| F21 | Goals with progress and sub-steps | M5 |
| F22 | Life areas and life balance rings | M5 |
| F23 | Library as an illustrated bookshelf: reading now, finished, want to read, progress, random pick | M6 |
| F24 | Notes: Markdown, tags, search | M6 |
| F25 | Vision board: draggable images and captions | M6 |
| F26 | Sunday reset: guided weekly review | M7 |
| F27 | JSON export and import of the user's data | M7 |
| F28 | Finance: expenses in AUD, category budgets, monthly chart, no-spend days | M8 |

## Steps sync: limits to accept
- Source: Google Health API. All or most of its scopes are restricted by Google.
- Free only while the Google Cloud app stays in Testing mode (up to 100 listed test users). Publishing it
  needs verification and a yearly security assessment, reported as paid, so we will not publish it.
- In Testing mode, consent is reported to expire after 7 days, so expect to reconnect about weekly.
- With no server, a sync runs only while the app is open. There is no background sync.
- Browser access to the API is unconfirmed. M2 starts with a short trial; if it fails or costs money,
  steps stay manual and we discuss alternatives.
- Your steps are counted by an Android phone with the Google Health app. It is unconfirmed that the API
  returns phone-only steps (they may stay in Health Connect, which a web app cannot read). The trial
  checks this first.

## Non-functional requirements
- N01 Cost: zero; stays within Firestore's free daily quotas for one user.
- N02 Security: database rules deny by default and are tested; no private keys in Git.
- N03 A web app, designed for a laptop browser first and responsive on iPad and phone browsers (from 360 px).
- N04 Performance: first load under 3 s on 4G; features are loaded on demand.
- N05 Brief loss of connection does not lose changes; they sync later. Not installable as a mobile app.
- N06 Accessibility: WCAG 2.1 AA basics, keyboard use, reduced motion.
- N07 Maintainability: adding a feature does not require editing other features.
- N08 Quality: lint, type check and tests pass before merge; 80% coverage on domain and service code.
- N09 Latest two versions of Chrome, Safari, Firefox and Edge, including Safari on iPad.

## Out of scope for v1.0
Mobile or installable apps, sharing between users, bank or calendar sync, notifications, AI features.

## Originality
The reel is inspiration for features only. Name, artwork, text and book covers are our own.
