# 13 — Technical Architecture

## 13.1 Overview diagram
```
┌────────────────────┐        ┌──────────────────────┐        ┌───────────────┐
│  React + Vite SPA  │  HTTP  │  Node.js + Express    │  HTTP  │  OpenAI API   │
│  Tailwind + shadcn  │ ─────▶ │  single service        │ ─────▶ │  (server-side │
│  (Vercel static)    │ ◀───── │  (Vercel serverless    │ ◀───── │   only)       │
└────────────────────┘        │   functions or a small │        └───────────────┘
                               │   Node server)         │
                               │        │                │
                               │        ▼                │
                               │  Local JSON mock data    │
                               │  (rules, members, claims,│
                               │   remark table)          │
                               └──────────────────────┘
```

## 13.2 Why this architecture (and not more)
- **No database:** All state needed for the demo (member profiles, claims, remark table) is small, static, and known at build time. A JSON file loaded into memory at server start is sufficient and removes an entire category of setup/deploy risk. Supabase is explicitly **not** required for the MVP; only reconsider it if a "should build" feature (e.g., persisting a judge's own custom scenario across a page refresh) is prioritized — and even then, prefer client-side state first.
- **No microservices / no agent orchestration:** All AI calls are single, well-scoped request/response calls (extraction, or explanation) — never a multi-step autonomous agent loop. This matches the hackathon principle "avoid complex AI agents" and keeps behavior predictable and debuggable under demo pressure.
- **No vector DB / RAG:** the "knowledge" the AI draws on (rule table, remark table) is small enough to pass directly in the prompt/context each call — retrieval infrastructure would be pure overhead here.
- **Single Express service, not split frontend/backend repos-with-infra:** keeps the 1.5-day build simple to deploy (one Vercel project, or a Vite frontend + a small serverless functions folder).

## 13.3 Frontend
- React + Vite, Tailwind CSS, shadcn/ui, Lucide icons.
- Client-side routing (e.g., React Router) matching the sitemap in `05_INFORMATION_ARCHITECTURE.md`.
- Local/session state for: current demo persona, in-progress claim intake answers, last rule-engine result (so Fix Path → Recheck doesn't require re-fetching everything).
- No `localStorage`/`sessionStorage` reliance if this ever runs as an embedded artifact preview; for the actual deployed Vercel app this constraint does not apply, but keeping state in React state/context is simplest either way.

## 13.4 Backend
- Node.js + Express, exposing the endpoints in `14_API_SPECIFICATION.md`.
- Holds the OpenAI API key as a server-side environment variable only — **never** sent to or readable by the browser.
- Holds the rule engine (`evaluateClaim`) as a pure, synchronous module, unit-tested independently of any HTTP/AI concerns (see `16_TESTING_PLAN.md`).

## 13.5 AI
- OpenAI API, called only from the Express backend.
- Requests use strict JSON-mode/structured-output prompting for the extraction calls (8.3, 8.5 Step A) so responses can be parsed reliably.
- Low temperature for explanation generation to keep tone consistent and reduce embellishment risk.

## 13.6 Data
- Local JSON files: `members.json`, `claims.json`, `rules.json` (mirrors `09_RULE_ENGINE_SPEC.md`), `remarks.json` (mirrors `10_MOCK_DATA_SPEC.md` §10.3).
- Loaded once at server start into memory; mutations from "Simulate fix" actions are held in-memory per session (reset on server restart — acceptable for a hackathon demo).

## 13.7 Deployment
- Vercel. Frontend as a static Vite build; backend as Vercel serverless functions (or a single Node server if simpler for the team's familiarity — either is acceptable, this is not a hard constraint).
- Environment variable `OPENAI_API_KEY` set in Vercel project settings, never committed to the repo.

## 13.8 Security
- No real Aadhaar/UAN/bank/OTP/password ever requested or stored (see `01_HACKATHON_REQUIREMENTS.md`).
- No authentication system beyond the persona picker — this is explicitly out of scope and stated as such in `/about`.
- CORS restricted to the deployed frontend origin.
- Rate-limit the AI endpoints minimally (basic per-IP throttle) to avoid runaway cost if the public URL gets unexpected traffic during judging.
