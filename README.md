# PF Sahayak

**Understand. Check. Fix. Claim.**

> Prevent claim failures before they happen.

PF Sahayak is a citizen-first EPFO prototype. It helps members understand whether a Provident Fund claim is ready **before** they submit — and, if a claim was already rejected, what went wrong and what to do next.

Most systems tell citizens that a claim failed. PF Sahayak tries to tell them **why it could fail first**.

This is a hackathon prototype using **synthetic data only**. It is not affiliated with EPFO and does not connect to any live government system.

---

## What it does

| Goal | What you get |
|---|---|
| Check if my claim is ready | 12-rule engine + **Claim Risk Radar** score |
| See what could go wrong | Highest-impact blocking issues and warnings |
| Fix an issue | Step-by-step fix path, then recheck |
| Understand a rejection | Rejection Decoder in plain language |
| Walk away with a plan | Resolution Pack + Grievance Preparation Pack |
| Check documents | Completeness checker (not authenticity) |

### Core journey

Citizen language → structured facts → **12 deterministic rules** → PASS / WARNING / FAIL → plain-language explanation → action.

**AI never decides eligibility.** The rule engine is the only authority. AI extracts, explains, and drafts. If AI is unavailable, rules and local fallbacks still work.

### Signature features

- **Claim Risk Radar** — readiness score (0–100) from actual rule results, not an AI prediction
- **What could go wrong?** — jump straight to the blocking rule
- **Claim Failure Simulator** — clone session data, break one condition, compare before/after
- **Resolution Pack** — problem, why it matters, steps, documents, HR draft, recheck
- **Grievance Pack** — draft for citizen review (not an EPFiGMS submission)
- **Under the hood** — user input → extracted JSON → 12-rule ledger → AI explanation
- **2-minute judge demo** — one click: Yagna (Aadhaar block) then Dhanush (rejected claim)

### Also in the app

Landing page · Dashboard (goal-first) · KYC / Profile · Passbook · UAN transfer · E-nomination · Claim status · Help · About · English / Hindi · Dark mode · Large-text (A+)

---

## 12-rule engine

| ID | Check |
|---|---|
| R-01 | Aadhaar linked to UAN |
| R-02 | PAN linked |
| R-03 | Bank + IFSC verified |
| R-04 | 12 months’ service for partial withdrawal |
| R-05 | At least 25% balance remains |
| R-06 | Employer digital KYC |
| R-07 | Category matches stated purpose |
| R-08 | Auto-settlement under ₹5 lakh |
| R-09 | Unemployment wait for full settlement |
| R-10 | EPS 36-month wait |
| R-11 | Unmerged prior UAN |
| R-12 | E-nomination |

R-06, R-09, and R-10 always show a **Needs verification** caveat. Sources disagree on those rules, so they never hard-fail a claim.

---

## Demo personas

| ID | Member | Story |
|---|---|---|
| demo-001 | Nikhil Mamilla | Everything clean → **READY** |
| demo-002 | Yagna Sri Hasa | Aadhaar not linked → **NOT READY** |
| demo-003 | Sreemouna Gopireddy | Multiple gaps |
| demo-004 | Dhanush | Already rejected → Rejection Decoder |

Evaluator login (shown on `/login`): `admin@gmail.com` / `admin123`

---

## Tech stack

React · Vite · TypeScript · Tailwind CSS · Firebase Auth · Mistral (explanations, with template fallback) · Node.js / Express (standalone API + tests)

---

## Run locally

```bash
npm install --prefix frontend
cp frontend/.env.example frontend/.env   # add Firebase keys; Mistral is optional
npm run dev
```

```bash
npm test              # backend rule + API tests
npm run dev:backend   # standalone Express API (optional)
```

Firebase setup: [`docs/FIREBASE_SETUP.md`](docs/FIREBASE_SETUP.md)

### Deploy on Firebase Hosting

From the repo root (`firebase.json` and `.firebaserc` are already set for project `pfsahayak`):

```bash
npm install --prefix frontend
npm install -g firebase-tools
firebase login
npm run deploy
```

Live URLs after deploy:

- https://pfsahayak.web.app
- https://pfsahayak.firebaseapp.com

Vite reads `frontend/.env` at **build** time, so keep those keys in place before `npm run deploy`.

### Deploy on Vercel

1. Open [vercel.com/new](https://vercel.com/new) and **Import** this GitHub repo.
2. Leave **Root Directory** empty (repo root). Build settings are already in `vercel.json`.
3. Add environment variables from your local `frontend/.env`:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_APP_ID`
   - `VITE_MISTRAL_API_KEY` (optional)
   - `VITE_MISTRAL_MODEL` = `mistral-small-latest` (optional)
4. Deploy. Copy the URL, then in Firebase Console → **Authentication** → **Settings** → **Authorized domains**, add the Vercel host (example: `pf-sahayak.vercel.app`).

---

## Repository

```
frontend/     Citizen web app
backend/      Rule engine, API, tests
shared/       Shared evaluateClaim() + types
database/     Postgres schema + seed
docs/         Research, design tokens, Firebase setup
```

---

**Prototype · Synthetic data · Not official EPFO.**
Eligibility is deterministic. The readiness score does not guarantee approval.
