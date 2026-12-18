# M0 test report

| Check | Result |
|-------|--------|
| Unit and component tests, at least 80% coverage | Pass |
| Repository contract: in-memory and Firestore | Pass |
| Security rules: signed out, not allowlisted, other user, owner | Pass |
| End to end on laptop, iPad and phone sizes (emulator) | Pass |
| Real Google sign-in on the live site | **Pending: owner** |

M0 is tagged `v0.1.0` after the pending check passes. There is no earlier milestone, so this suite is the
regression baseline.

## Known points
- The iPad and phone runs emulate those devices; they are not tests on physical hardware.
- The JavaScript bundle is about 276 kB compressed, mostly Firebase. Feature pages will load on demand
  from M1 (N04).
- `main` is not yet protected in GitHub settings.
