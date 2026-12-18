# M0 Foundation (v0.1.0)

## Task 1: Plan
Approve requirements.md, architecture.md and this file.

## Task 2: Implement, one branch and pull request each
1. chore/scaffold: Vite, React, TypeScript, lint, format, unit test runner.
2. ci/pipeline: checks on every pull request; deploy to GitHub Pages from main.
3. feat/app-shell: sidebar, routing, feature registry, empty Today and Settings.
4. feat/data-layer: repository interfaces, in-memory and Firestore versions, rules.
5. feat/auth: Google sign-in, owner allowlist.

## Task 3: Test
- Unit: registry, repositories (same contract tests for both versions).
- Rules: signed out, non-owner and owner access.
- End to end: load the site, sign in (emulator), navigate, sign out, on desktop and phone widths.
- Manual: real Google sign-in on the deployed site.

## Done when
CI is green, the site is live, you have signed in on it, and the commit is tagged v0.1.0.
There is no earlier milestone, so this suite becomes the regression baseline.

## Needed from you
- An empty public GitHub repository named Planner (no README or licence).
- A Firebase project on the Spark plan with Google sign-in and Firestore enabled (before step 4).
- Permission to install Java with Homebrew, for the Firebase emulator (before step 4).
