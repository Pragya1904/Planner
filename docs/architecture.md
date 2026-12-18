# Architecture (proposed, awaiting approval)

## Stack
React, TypeScript (strict), Vite, React Router (hash routing, as GitHub Pages has no server rewrites),
Firebase Auth and Firestore, Vitest, Testing Library, Firebase Emulator, Playwright, GitHub Actions.

## Layers (dependencies point downwards only)
1. UI: components and hooks.
2. Services: use cases, no React or Firebase imports.
3. Domain: entities, rules, repository interfaces.
4. Infrastructure: Firestore and in-memory implementations, wired in one composition root.

## Folder layout
    src/
      app/        shell, routing, composition root, feature registry
      core/       auth, events, dates, repository base types
      shared/     reusable UI and theme
      infrastructure/  Firebase and in-memory adapters
      features/   one folder per feature: domain, services, data, ui, index.ts
    tests/        integration, rules, end-to-end
    docs/

A feature exposes only its index.ts, which registers routes, sidebar entry and Today widgets.
Features never import each other; they communicate through domain events. Lint enforces this.

## Patterns, used only where they earn their place
- Repository and dependency injection: swap Firestore for in-memory in tests.
- Registry (open/closed): new features plug in without changes to the shell.
- Observer: habit or goal events feed XP, trophies and balance.
- Strategy: streak and XP rules.
- Adapter: isolates the Firebase SDK and the steps provider, so another source can replace Google Health.

## Data
Everything sits under users/{uid}/..., one collection per feature. Each document carries a schema
version so later changes can migrate. Daily logs are one document per day to save reads.

## Security
The Firebase web config is public by design; access is enforced by Firestore rules. It is still kept out
of Git (`.env.local` locally, repository variables in GitHub Actions) to avoid secret-scanning alerts. Owner-only access
uses an allowlist document created in the Firebase console, so no email or ID is committed.

## Testing
Scripts are written in Python. The Firebase Emulator needs Java, so rules and sign-in tests run only in
GitHub Actions, where Java is preinstalled; nothing Java is installed locally. Local tests use the
in-memory repositories.

Each feature brings unit and integration tests; each milestone adds end-to-end journeys.
CI runs the whole accumulated suite on every pull request. A bug fix starts with a failing test.
