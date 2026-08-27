# PF Sahayak

**Understand. Check. Fix. Claim.** — a hackathon proof of concept that redesigns the EPFO citizen experience around goals, not form numbers.

This repo is built as **three deliberately separated layers**. Judges click the frontend. The backend and database are real, complete, and independently verifiable — they are **not wired together in this phase**.

| Layer | What it is | How to run it | Talks to the others? |
|---|---|---|---|
| `frontend/` | React + Vite mock-driven product | `cd frontend && npm install && npm run dev` | **No.** `dataClient` = `mockDataClient` |
| `backend/` | Express + rule engine + OpenAI (with fallbacks) | `cd backend && npm install && npm run dev` then `npm test` | **No.** Reads `backend/src/data/*.json` |
| `database/` | Postgres schema + seed of the 4 demo scenarios | See `database/README.md` (Docker/`psql`) | **No.** Nothing connects |

```
frontend/     Citizen app (Vite + React). Start here for the demo.
backend/      Standalone Express API + 12-rule engine + tests.
shared/       Shared evaluateClaim() and TypeScript types.
database/     Postgres schema + seed. Not connected at runtime.
docs/         Research specs and design tokens.
api/          Vercel serverless entry that re-exports the backend app.
```

Research docs (read-only source of truth): `docs/research/`.

Design tokens: `docs/design/DESIGN_SYSTEM.md`.

## Why it looks connected but isn't

The frontend implements the full Readiness ↔ Fix Path ↔ Recheck ↔ Decoder loop **in the browser**: local JSON in `frontend/src/data/`, a client-side copy of the rule engine (`frontend/src/lib/ruleEngine.ts` → `shared/evaluateClaim.js`), and — when a Mistral key is present — live plain-language explanations that always degrade to cached/template text.

The backend implements every endpoint in `14_API_SPECIFICATION.md` for real, including OpenAI when `OPENAI_API_KEY` is set. The frontend does not call it.

The database is a complete schema + seed matching `10_MOCK_DATA_SPEC.md`. Neither app reads or writes it yet.

This is intentional. If the project is shortlisted, connecting the three layers should be a 1–2 day wiring task, not a rebuild.

If shortlisted: (1) point `backend/src/data/` at the database instead of local JSON — swap the small data-access module only, routes/rules/AI code untouched; (2) implement `liveDataClient.ts` in the frontend as real `fetch()` calls against the now-live backend; (3) flip the one-line `dataClient` selector in `frontend/src/config.ts`; (4) remove the mock-only disclaimer banner or change its copy to reflect real-data status. No architectural rework is required — this was designed for exactly this handoff.

## Authentication (real Firebase, synthetic EPFO data)

Firebase **Email/Password** is implemented and **supersedes** the earlier “no real auth / demo-persona picker only” MVP note.

- Unauthenticated visitors see the public **Landing Page** (`/`) and **Sign In** (`/login`).
- Judges use the evaluator account shown on `/login`: `admin@gmail.com` / `admin123` (one-click autofill is on that screen). Setup: `docs/FIREBASE_SETUP.md`.
- After Firebase login, the existing **persona picker** (`/demo-login`) still chooses which of the four synthetic citizens to view. Auth and persona selection stay separate layers.
- All EPFO member, KYC, and claim data remains fully synthetic. There is no connection to the real EPFO.

## AI layer (Mistral, with a guaranteed fallback)

Explanation text is generated live by Mistral (`mistral-small-latest`) when `VITE_MISTRAL_API_KEY` is set in `frontend/.env`; eligibility itself is still decided only by the rule engine.

- **Where it runs:** readiness summary, rejection-remark explanation, and free-text intake extraction (`frontend/src/lib/aiExplain.ts`).
- **Never blocks the UI:** 9-second timeout, and any failure (timeout, offline, bad JSON) returns the local template/keyword result instead.
- **Rate-limit safe:** the first `429`/`402`/`401` puts the client in a 90-second cooldown, so later screens skip the network and answer instantly from the fallback.
- **Cheap by design:** replies are capped at ~2 sentences / ~110 tokens, and identical requests are served from a session cache, so re-opening a result or switching language costs nothing.
- **Honest labelling:** every explanation card says whether it was model-generated or a template fallback.
- **Key handling:** `VITE_` variables ship inside the browser bundle, so treat this key as public — rotate it after judging, or move the call behind `backend/` for real use.

## Demo flow

Open the site → **Sign In** (evaluator credentials on `/login`) → pick a synthetic persona (Nikhil / Yagna / Sreemouna / Dhanush) → use the app. Sign out returns to the public landing page.

## Scripts

```bash
npm run dev              # frontend only (what judges use)
npm run dev:backend      # standalone API on :3001
npm test                 # backend unit + API tests
npm run seed:demo-user   # create admin@gmail.com evaluator account in Firebase
```

## Copy env files before running

```bash
cp frontend/.env.example frontend/.env   # Firebase + optional Mistral
cp backend/.env.example backend/.env     # optional OpenAI for the standalone API
```

Never commit `.env` files. `.env.example` files are safe templates.

## Publish to GitHub (when you are ready)

```bash
git branch -M main
git remote add origin https://github.com/<your-org>/<your-repo>.git
git commit -m "Initial PF Sahayak hackathon prototype"
git push -u origin main
```

Files are already staged. Keys, `node_modules`, and build output are gitignored.
