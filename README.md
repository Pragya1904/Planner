# Planner

A personal life planner: habits, calendar, journal, goals, library, notes and money in one place.
Static web app on GitHub Pages with Firebase for sign-in and data.

Status: M3 Health and wellbeing complete (v0.4.0). M4 Calendar ready to try.

Live: https://pragya1904.github.io/Planner/

- [Requirements](docs/requirements.md)
- [Architecture](docs/architecture.md)
- [M0 plan](docs/milestones/M0-foundation.md)
- [Firebase setup](docs/firebase-setup.md)
- [Design and palette](docs/design.md)
- [M0 test report](docs/milestones/M0-test-report.md)

- [M1 plan](docs/milestones/M1-dashboard.md) and [test report](docs/milestones/M1-test-report.md)
- [M2 plan](docs/milestones/M2-gamification.md) and [test report](docs/milestones/M2-test-report.md)
- [M3 plan](docs/milestones/M3-wellbeing.md) and [test report](docs/milestones/M3-test-report.md)
- [M4 plan](docs/milestones/M4-calendar.md) and [test report](docs/milestones/M4-test-report.md)
- [Calendar sync plan](docs/milestones/M4.1-calendar-sync.md), [test report](docs/milestones/M4.1-test-report.md) and [relay setup](docs/calendar-relay-setup.md)

## Development
Node 24 or newer. Copy `.env.example` to `.env.local` and fill it in.

    npm install
    npm run dev      # http://localhost:5173/Planner/
    VITE_DEMO=true npm run dev   # try it without signing in; nothing is saved
    npm run check    # format, lint, types, unit tests, build

Emulator and end-to-end tests (`test:emulator`, `test:e2e`) need Java and run in GitHub Actions.
