# Requirements (v0.2, awaiting approval)

Once approved this is frozen. Later changes go through a pull request that edits this file.
Source: a screen recording of a planner demo, reviewed frame by frame (audio not used).
Detailed behaviour and acceptance criteria are agreed in each milestone's plan.

## Decisions
- D1 Sign-in is limited to the owner at first; the data model supports more users.
- D2 All features ship in v1.0, in milestone order. The dashboard has top priority, finance the lowest.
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
| F04 | Dashboard scenery by time of day, habit flowers | M1 |
| F05 | Habits: create, edit, archive, daily check-off, targets (count or time) | M1 |
| F06 | Streaks per habit | M1 |
| F07 | Water tracker with daily target | M1 |
| F08 | To-dos | M1 |
| F09 | Quick add from anywhere, with keyboard shortcut | M1 |
| F10 | Health and Nutrition section: daily steps with target and history, manual entry | M2 |
| F11 | Steps sync from the Google Health API, at most 2 syncs a day, only while free | M2 |
| F12 | Nutrition tracking (scope to be agreed, see open questions) | M2 |
| F13 | Sleep log with dial and weekly view | M2 |
| F14 | Mood and energy check-in, mood history | M2 |
| F15 | Journal: three good things, free text | M2 |
| F16 | Breathing timer (1, 3, 5 minutes) | M2 |
| F17 | Calendar week view with events; day timeline on the dashboard | M3 |
| F18 | Goals with progress and sub-steps | M4 |
| F19 | Life areas and life balance rings | M4 |
| F20 | XP, levels, growing tree, trophies | M4 |
| F21 | Consistency grid | M4 |
| F22 | Library: reading now, finished, want to read, page progress, random pick | M5 |
| F23 | Notes: Markdown, tags, search | M5 |
| F24 | Vision board: draggable images and captions | M5 |
| F25 | Sunday reset: guided weekly review | M6 |
| F26 | JSON export and import of the user's data | M6 |
| F27 | Finance: expenses in AUD, category budgets, monthly chart, no-spend days | M7 |

## Steps sync: limits to accept
- Source: Google Health API. All or most of its scopes are restricted by Google.
- Free only while the Google Cloud app stays in Testing mode (up to 100 listed test users). Publishing it
  needs verification and a yearly security assessment, reported as paid, so we will not publish it.
- In Testing mode, consent is reported to expire after 7 days, so expect to reconnect about weekly.
- With no server, a sync runs only while the app is open. There is no background sync.
- Browser access to the API is unconfirmed. M2 starts with a short trial; if it fails or costs money,
  steps stay manual and we discuss alternatives.

## Open questions
- Which phone or watch records your steps, and do they appear in the Google Health app?
- What should Nutrition track: a simple meal log, calories, or macros?

## Non-functional requirements
- N01 Cost: zero; stays within Firestore's free daily quotas for one user.
- N02 Security: database rules deny by default and are tested; no private keys in Git.
- N03 Responsive from 360 px wide to desktop.
- N04 Performance: first load under 3 s on 4G; features are loaded on demand.
- N05 Offline: installable; reads and writes work offline and sync later.
- N06 Accessibility: WCAG 2.1 AA basics, keyboard use, reduced motion.
- N07 Maintainability: adding a feature does not require editing other features.
- N08 Quality: lint, type check and tests pass before merge; 80% coverage on domain and service code.
- N09 Latest two versions of Chrome, Safari, Firefox and Edge.

## Out of scope for v1.0
Native mobile apps, sharing between users, bank or calendar sync, notifications, AI features.

## Originality
The reel is inspiration for features only. Name, artwork, text and book covers are our own.
