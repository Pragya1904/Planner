# Firebase setup (needed before M0 step 4)

Site address: `https://pragya1904.github.io/Planner/`

## Project
1. At https://console.firebase.google.com create a project. Google Analytics: off. Plan: Spark (free).
2. Add a **Web app**. Do not enable Firebase Hosting.

## Getting the config
1. Click the gear icon beside Project Overview, then **Project settings**, tab **General**.
2. Scroll to **Your apps**. If there is none, click the web icon `</>`, nickname `Planner`, leave Hosting
   unticked, and register.
3. Under **SDK setup and configuration** choose **Config** and copy the `firebaseConfig` object.

## Authentication
1. Get started, then Sign-in method: enable **Google** only. Public name: Planner. Pick your support email.
2. Settings, Authorized domains: add `pragya1904.github.io` (domain only, no `https://` or path)
   and `localhost` for local development.

## Firestore
1. Create database: Standard edition, database ID `(default)`.
2. Location: `australia-southeast1` (Sydney). This cannot be changed later.
3. Start in **production mode**.
4. Rules tab: replace the contents with the rules below and publish.

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/{document=**} {
      allow read, write: if request.auth != null
        && request.auth.uid == userId
        && exists(/databases/$(database)/documents/allowlist/$(request.auth.uid));
    }
  }
}
```

Everything else, including the allowlist itself, is denied to the app.

## Owner access (after your first sign-in)
1. Authentication, Users: copy your **User UID**.
2. Firestore, Data: create collection `allowlist`, document ID = that UID, with a field `owner` = `true`.

## Send me
Only the `firebaseConfig` object. It is public by design. Never send a service account key or password.

## GitHub variables (so the live site can connect)
Repository **Settings**, **Secrets and variables**, **Actions**, **Variables** tab. Add these four with the
values from your config, then re-run the latest CI run on `main` (Actions tab):
`VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID`.

## Not needed
Cloud Storage, Cloud Functions, Hosting, and the Blaze (paid) plan.
