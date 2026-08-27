# 17 — Development Roadmap

Each phase: Objective · Tasks · Deliverables · Likely files · Dependencies · Definition of Done (DoD) · What NOT to do.

## Phase 1 — Research + Architecture (COMPLETE — this document package)
- **Objective:** Produce this documentation package.
- **DoD:** All 19 files in `docs/research/` exist, are internally consistent (see `README.md` consistency audit), and contain no unresolved contradictions presented as fact.
- **What NOT to do:** Do not start coding during this phase (per the original instruction to the research agent).

## Phase 2 — Project Setup + Design System
- **Tasks:** Scaffold Vite + React + Tailwind + shadcn/ui; install Lucide; set up Express backend skeleton; configure Vercel project; set up `OPENAI_API_KEY` env var.
- **Deliverables:** Empty-but-running frontend + backend, deployed once to Vercel as a smoke test.
- **Files:** `package.json`(s), `vite.config.ts`, `tailwind.config.js`, `server/index.js`.
- **Dependencies:** none.
- **DoD:** `npm run dev` works locally for both frontend and backend; a placeholder deploy is live on a Vercel URL.
- **What NOT to do:** Do not add a database, auth library, or any infra beyond `13_TECHNICAL_ARCHITECTURE.md`.

## Phase 3 — Website Shell + Navigation
- **Tasks:** Implement routing per `05_INFORMATION_ARCHITECTURE.md` sitemap; header/footer; mobile bottom-tab nav; persistent disclaimer component (Screen 19).
- **Deliverables:** All routes exist and render placeholder content.
- **Dependencies:** Phase 2.
- **DoD:** Every URL in the sitemap loads without error, nav highlights correctly.

## Phase 4 — Home + Services
- **Tasks:** Build Screens 1 and 3 fully per `11_SCREEN_SPECIFICATIONS.md`.
- **Dependencies:** Phase 3.
- **DoD:** Home's goal buttons route correctly; free-text box is present (AI wiring comes in Phase 12, UI can be built first with a stub response).

## Phase 5 — Demo Login + Member Dashboard
- **Tasks:** Build Screens 2 and 4; wire `GET /api/sample-scenarios`; implement in-memory persona/session state.
- **Dependencies:** Phase 2 (backend), mock data files (`members.json`, `claims.json` — pull directly from `10_MOCK_DATA_SPEC.md`).
- **DoD:** Picking any of the 4 personas lands on a Dashboard correctly reflecting that persona's KYC/claims data.

## Phase 6 — PF Sahayak Intake
- **Tasks:** Build Screen 6 (Readiness intake) UI + guided-question logic; wire `POST /api/intake` (can initially return a stubbed/rule-based extraction before Phase 12's real AI wiring).
- **Dependencies:** Phase 5.
- **DoD:** Submitting free text + guided answers produces a complete `Claim Request` object ready for the rule engine.

## Phase 7 — Rule Engine
- **Tasks:** Implement `evaluateClaim()` exactly per `09_RULE_ENGINE_SPEC.md` (all 12 rules); unit tests per `16_TESTING_PLAN.md`.
- **Dependencies:** none beyond Phase 2 (pure function, can be built in isolation).
- **DoD:** All rule unit tests pass; all 4 scenario combined tests pass.

## Phase 8 — Claim Readiness (Result + Fix Path + Recheck loop)
- **Tasks:** Build Screens 7 and 8; wire `POST /api/check-eligibility` (template-based explanation for now, real AI in Phase 12); implement the Simulate Fix → Recheck loop end-to-end.
- **Dependencies:** Phases 6, 7.
- **DoD:** Scenario B/C fully demonstrable end-to-end (FAIL → Fix → Recheck → READY) using template explanations.

## Phase 9 — Rejection Decoder
- **Tasks:** Build Screens 9 and 10; wire `POST /api/decode-remark` (table-lookup only for now); reuse the Fix Path component from Phase 8.
- **Dependencies:** Phase 8 (shared Fix Path component), remark table (`10_MOCK_DATA_SPEC.md` §10.3).
- **DoD:** Scenario D demonstrable end-to-end (Rejected claim → Decoder → Fix → Ready to resubmit).

## Phase 10 — Fix Path completeness + KYC/Profile
- **Tasks:** Build Screen 11 (KYC/Profile) fully, including the deep-link-and-return behavior from Fix Path.
- **Dependencies:** Phases 8–9.
- **DoD:** KYC page correctly reflects and updates persona state; deep-linked recheck works.

## Phase 11 — Mock Claim Submission + Status
- **Tasks:** Build Screen 15 (Claim Status) with the timeline component; wire `POST /api/submit-claim`.
- **Dependencies:** Phase 8.
- **DoD:** A READY claim submits to Settled; a (forced/edge-case) not-ready submission correctly returns Rejected with a remark, per the API spec's honesty behavior.

## Phase 12 — OpenAI Integration
- **Tasks:** Replace all stub/template AI responses with real OpenAI calls per `08_AI_ARCHITECTURE.md` (intent detection, intake extraction, eligibility explanation, remark decoding); implement the fallback behavior (§8.6) and pre-cache the 4 scenarios' explanation text.
- **Dependencies:** Phases 6–9 (endpoints must already exist with stub logic to swap in real calls).
- **DoD:** All AI use cases produce grounded, non-hallucinated output per the guardrails in §8.8; fallback verified by disabling the API key locally.

## Phase 13 — Hindi + Accessibility
- **Tasks:** Add the `lang` parameter end-to-end (Screens + API); accessibility pass (contrast, focus states, status badge label/icon redundancy).
- **Dependencies:** Phase 12.
- **DoD:** Toggling Hindi produces correctly-rendered, non-truncated explanation text on all relevant screens.

## Phase 14 — Responsive UI + Polish
- **Tasks:** Mobile pass on all 19 screens; apply `12_DESIGN_SYSTEM.md` consistently; remove any remaining placeholder styling.
- **Dependencies:** all prior phases substantially complete.
- **DoD:** No layout breakage at ~375px width; visual consistency across all screens.

## Phase 15 — Testing
- **Tasks:** Execute `16_TESTING_PLAN.md` in full.
- **Dependencies:** Phase 14.
- **DoD:** All listed test categories pass; known failure cases explicitly verified, not assumed.

## Phase 16 — Deployment
- **Tasks:** Final Vercel deploy; verify env vars; test on a fresh incognito browser and a different network.
- **Dependencies:** Phase 15.
- **DoD:** Public URL works end-to-end for a user with zero prior context, on both desktop and mobile.

## Phase 17 — Hackathon Demo Preparation
- **Tasks:** Rehearse `15_DEMO_FLOW.md` at least twice; prepare the backup/offline-safe path; prepare answers to likely judge questions (novelty, source-of-truth for rules, why AI is necessary) drawing directly from `02`, `03`, and `08`.
- **Dependencies:** Phase 16.
- **DoD:** Presenter can deliver the full 2-minute flow confidently within time, with a working fallback if live AI or network fails.
