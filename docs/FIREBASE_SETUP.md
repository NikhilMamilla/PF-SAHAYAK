# Firebase setup (PF Sahayak)

Real **Email/Password** authentication gates the app. EPFO member/claim data stays fully synthetic and is still chosen on `/demo-login` after sign-in. Those two layers must stay separate.

## 1. Create the Firebase project

1. Open [Firebase Console](https://console.firebase.google.com) and create a project (this demo uses `pfsahayak`).
2. **Authentication → Sign-in method → Email/Password** — enable Email/Password only.
3. **Project settings → Your apps → Web** — register a web app and copy the config object.

## 2. Frontend env

Copy `frontend/.env.example` to `frontend/.env` (never commit `.env`):

```
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_APP_ID=...
```

Restart `npm run dev` after changing `.env`.

## 3. Seed the evaluator account

Preferred account (shown on `/login` for judges):

- Email: `admin@gmail.com`
- Password: `admin123`

### Option A — script (recommended)

From the repo root:

```bash
node backend/scripts/seedDemoUser.js
```

The script:

1. Uses `backend/serviceAccountKey.json` + `firebase-admin` if that file exists (download it from Project settings → Service accounts).
2. Otherwise reads `VITE_FIREBASE_API_KEY` from `frontend/.env` and creates the user via the Identity Toolkit REST API.

If the account already exists, the script skips it.

Never commit `serviceAccountKey.json` (already in `.gitignore`).

### Option B — Firebase Console

**Authentication → Users → Add user** with the email and password above.

## 4. How auth is wired

| Concern | Who decides |
|---|---|
| Is there a logged-in session? | Firebase (`AuthContext`) |
| Which synthetic citizen’s data? | Persona picker (`/demo-login`) |

Public routes: `/`, `/login`, `/signup`, `/about`, `/help`.

After a successful Firebase sign-in the app routes to `/demo-login`, not the dashboard.

`/signup` calls `createUserWithEmailAndPassword`, so accounts created there are real users in
your Firebase project (visible under **Authentication → Users**) and land on the same persona
picker. Evaluators do not need it — the seeded credentials are shown on `/login`. To close
sign-up off entirely, disable Email/Password sign-up in Firebase; the page then shows the
plain-language `auth/operation-not-allowed` message.

Sign out returns to `/`.

## 5. Deploy to Firebase Hosting

Hosting is configured at the repo root (`firebase.json` + `.firebaserc` → project `pfsahayak`). Public files come from `frontend/dist`. Client routes rewrite to `index.html`.

From the repo root:

```bash
npm install --prefix frontend
npm install -g firebase-tools
firebase login
npm run deploy
```

That builds the Vite app (using `frontend/.env`) and deploys Hosting only.

After the first deploy, later updates are just:

```bash
npm run deploy
```

Live URLs:

- https://pfsahayak.web.app
- https://pfsahayak.firebaseapp.com

Those hosts are already authorized for Firebase Auth on this project. If you add a custom domain, add it under **Authentication → Settings → Authorized domains**.
