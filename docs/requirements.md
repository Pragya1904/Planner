# Requirements (v0.1, awaiting approval)

Once approved this is frozen. Later changes go through a pull request that edits this file.
Source: a screen recording of a planner demo, reviewed frame by frame (audio not used).
Detailed behaviour and acceptance criteria are agreed in each milestone's plan.

## Assumed decisions (please confirm)
- D1 Sign-in is limited to the owner at first; the data model supports more users.
- D2 All features ship in v1.0, in milestone order.
- D3 The repository is public. Personal data lives only in the database.
- D4 Firebase Authentication and Cloud Firestore, free Spark plan.
- D5 Currency INR, week starts Monday; both changeable in Settings.
- D6 Working name "Planner". "Gym" is a habit; no detailed workout log.

## Functional requirements
| ID | Requirement | Milestone |
|----|-------------|-----------|
| F01 | Google sign-in and sign-out | M0 |
| F02 | App shell: collapsible sidebar, routing, Today page, Settings | M0 |
| F03 | Habits: create, edit, archive, daily check-off, targets (count or time) | M1 |
| F04 | Streaks per habit | M1 |
| F05 | Water tracker with daily target | M1 |
| F06 | To-dos | M1 |
| F07 | Quick add from anywhere, with keyboard shortcut | M1 |
| F08 | Calendar week view with events | M2 |
| F09 | Day timeline on Today | M2 |
| F10 | Mood and energy check-in, mood history | M3 |
| F11 | Journal: three good things, free text | M3 |
| F12 | Sleep log with dial and weekly view | M3 |
| F13 | Breathing timer (1, 3, 5 minutes) | M3 |
| F14 | Goals with progress and sub-steps | M4 |
| F15 | Life areas and life balance rings | M4 |
| F16 | XP, levels, growing tree, trophies | M4 |
| F17 | Consistency grid | M4 |
| F18 | Library: reading now, finished, want to read, page progress, random pick | M5 |
| F19 | Notes: Markdown, tags, search | M5 |
| F20 | Vision board: draggable images and captions | M5 |
| F21 | Money: expenses, category budgets, monthly chart, no-spend days | M6 |
| F22 | Sunday reset: guided weekly review | M6 |
| F23 | Animated scenery by time of day; habit flowers | M7 |
| F24 | JSON export and import of the user's data | M7 |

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
