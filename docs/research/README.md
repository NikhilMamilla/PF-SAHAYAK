# PF Sahayak — Research & Documentation Package

**"EPFO redesigned around what citizens want to accomplish."**

This package is the complete, implementation-ready source of truth for building the PF Sahayak hackathon prototype. It was produced as a research/documentation phase — **no application code was written**. A coding agent (Cursor, Antigravity, Kiro, etc.) should be able to build the entire prototype from these files without repeating the research.

## Documentation map

| File | What it answers |
|---|---|
| `00_PROJECT_BRIEF.md` | What are we building and why? |
| `01_HACKATHON_REQUIREMENTS.md` | What does the hackathon actually require? |
| `02_EPFO_RESEARCH.md` | What is the current (2026) EPFO ecosystem, and what changed? |
| `03_EXISTING_UX_ANALYSIS.md` | Where does the current experience hurt, and what already exists in this space? |
| `04_SERVICE_MAP.md` | Which EPFO services matter, and how deep do we go on each? |
| `05_INFORMATION_ARCHITECTURE.md` | How is the redesigned site organized? |
| `06_USER_JOURNEYS.md` | What does the citizen actually do, step by step? |
| `07_FEATURE_SPECIFICATION.md` | What exact features exist, and at what priority? |
| `08_AI_ARCHITECTURE.md` | Where exactly does OpenAI get used, and where is it constrained? |
| `09_RULE_ENGINE_SPEC.md` | What are the deterministic eligibility rules, and how confident are we in each? |
| `10_MOCK_DATA_SPEC.md` | What synthetic data does the prototype run on? |
| `11_SCREEN_SPECIFICATIONS.md` | What does every screen contain? |
| `12_DESIGN_SYSTEM.md` | What should it look/feel like? |
| `13_TECHNICAL_ARCHITECTURE.md` | What's the stack and why is it this simple? |
| `14_API_SPECIFICATION.md` | What are the exact backend endpoints? |
| `15_DEMO_FLOW.md` | What do we show judges, second by second? |
| `16_TESTING_PLAN.md` | How do we know it actually works before judging? |
| `17_DEVELOPMENT_ROADMAP.md` | What gets built in what order? |
| `SOURCE_INDEX.md` | Where did every rule/fact in this package come from, and how confident are we? |

## How a coding agent should use this documentation
1. Start with `00_PROJECT_BRIEF.md` and `01_HACKATHON_REQUIREMENTS.md` for orientation.
2. Follow `17_DEVELOPMENT_ROADMAP.md` phase-by-phase — it references the exact other files needed at each step.
3. Treat `09_RULE_ENGINE_SPEC.md` and `10_MOCK_DATA_SPEC.md` as the frozen data contract — the rule engine, mock data files, and API responses must all match these schemas exactly (see the consistency audit below).
4. Treat `08_AI_ARCHITECTURE.md` §8.8 (guardrails) as non-negotiable product constraints, not suggestions — they exist to keep the AI defensible in front of judges.
5. Do not invent new EPFO rules beyond `09_RULE_ENGINE_SPEC.md`. If a new rule seems necessary during implementation, it must go through the same VERIFIED / PARTIALLY VERIFIED / NEEDS VERIFICATION classification before being added.

## MVP (must-build path)
Home → Demo access → Dashboard → PF Sahayak intake → Rule engine → Claim readiness result → Fix path → Recheck → Mock submission → Claim status, **and** Rejection remark → AI decoder → Fix path → Recheck. Full detail in `07_FEATURE_SPECIFICATION.md` (P0 rows) and `11_SCREEN_SPECIFICATIONS.md`.

## Development sequence
See `17_DEVELOPMENT_ROADMAP.md` Phases 2–17 (Phase 1 = this document package, already complete).

---

## Consistency audit

Cross-checks performed across the package before finalizing:
- [x] Every service in `04_SERVICE_MAP.md` marked Priority A/B has a corresponding screen in `11_SCREEN_SPECIFICATIONS.md`. (KYC → Screen 11; Claims/Readiness/Decoder → Screens 5–10; Passbook → Screen 12; Transfer → Screen 13; Nomination → Screen 14; Claim Status → Screen 15; Grievance → Screen 16.)
- [x] Every field referenced by a rule in `09_RULE_ENGINE_SPEC.md` (e.g., `kyc.aadhaar_seeded`, `approx_service_months`, `prior_uan_count`, `nomination_filed`, `includes_eps_component`) exists in the `10_MOCK_DATA_SPEC.md` schemas.
- [x] Every AI use case in `08_AI_ARCHITECTURE.md` (intent detection, intake extraction, eligibility explanation, remark decoding) has a matching endpoint in `14_API_SPECIFICATION.md`.
- [x] Every endpoint in `14_API_SPECIFICATION.md` is referenced by at least one screen in `11_SCREEN_SPECIFICATIONS.md` and appears in the correct roadmap phase in `17_DEVELOPMENT_ROADMAP.md`.
- [x] The 4 sample scenarios in `10_MOCK_DATA_SPEC.md` are each explicitly used somewhere: Scenario A implicitly (baseline/READY case), B in the primary demo script (`15_DEMO_FLOW.md`), C as the multi-issue test case (`16_TESTING_PLAN.md`), D as the Decoder demo case (`15_DEMO_FLOW.md`, `11_SCREEN_SPECIFICATIONS.md` Screen 4).
- [x] Every rule marked NEEDS VERIFICATION or CONFLICTING in `09_RULE_ENGINE_SPEC.md` is (a) restricted to WARNING/INFO status, never FAIL, and (b) has a corresponding unit-test guard in `16_TESTING_PLAN.md`.
- [x] The design system's status-color vocabulary (`12_DESIGN_SYSTEM.md`) is used identically in the Readiness Result, Decoder Result, KYC, and Claim Status screens (`11_SCREEN_SPECIFICATIONS.md`).
- [x] The "no form numbers shown to citizens" decision (`00_PROJECT_BRIEF.md`, `02_EPFO_RESEARCH.md` §2.2, `05_INFORMATION_ARCHITECTURE.md` §5.1) is reflected consistently — no screen spec or mock data field exposes "Form 19/10C/31" in citizen-facing copy.

## Final summary

### 1. Confirmed facts
- EPFO operates multiple distinct portals (member e-Sewa, main site, EPFiGMS grievance system, UMANG) with genuine "which one do I use" confusion.
- UAN allotment now happens only via Aadhaar Face Authentication on UMANG; direct web-portal allotment is discontinued.
- E-Nomination is mandatory under the EPF Scheme, 2026.
- Complete KYC (Aadhaar-seeding, PAN-linking, verified bank account) is a precondition for auto-settlement and any future UPI/ATM access.
- The 13 old partial-withdrawal categories have been consolidated into 3 (Essential Needs / Housing Needs / Special Circumstances) as part of a major 2026 EPFO 3.0 overhaul, corroborated by many independent sources.
- Auto-settlement threshold has been raised from ₹1 lakh to ₹5 lakh.
- UPI/ATM-based withdrawal exists but was not fully, nationally live as of the most recent source in this research (July 2026).

### 2. Design decisions (ours, not government facts)
- Citizen-first, goal-based navigation replacing form-number/department-first navigation.
- The specific mapping of citizen free-text goals to the 3 EPF Scheme, 2026 categories (+ Full Settlement/Transfer as separate paths).
- The AI-extraction → deterministic-rule-engine → AI-explanation architecture as the safety/defensibility pattern.
- The choice to represent UPI/ATM withdrawal as "Coming Soon" rather than a working mock, to avoid over-claiming a not-yet-fully-shipped real capability.
- The two-way Readiness/Decoder split as the core, fully-built journey, with all other services kept representative-only.

### 3. Assumptions
- That judges will accept a clearly-labeled, evidence-based prototype even where some numeric thresholds are marked illustrative rather than certified.
- That a small, curated 8-entry remark table is sufficient to demonstrate the Decoder's value convincingly within a 2-minute demo, without needing an exhaustive remark taxonomy.
- That in-memory (non-persistent) mock state is acceptable for a hackathon demo (no database required).

### 4. Items requiring future verification (before any real-world use beyond this hackathon)
- Exact unemployment/full-settlement waiting period and percentage split (R-09).
- Whether employer-side digital KYC approval is or isn't still required for auto-settlement (R-06).
- The EPS 36-month pension waiting-period figure (R-10, single-sourced).
- All of the above should be checked against the primary EPF Scheme, 2026 gazette notification/CBT circular, not secondary financial-content sites, before ever being presented as certain.

### 5. MVP features
Per `07_FEATURE_SPECIFICATION.md` P0 rows and `11_SCREEN_SPECIFICATIONS.md`: Home routing, demo login, dashboard, Claim Readiness (intake → rule engine → result → fix path → recheck → mock submission → status), Rejection Decoder (intake → match → explanation → fix path → recheck), KYC/Profile mock view, persistent disclaimer.

### 6. Features deferred
Hindi toggle, mobile polish pass, sample-scenario quick-start shortcuts, progress-tracker visualization (all P1); voice input, downloadable checklist, statistics visualization, extra animation polish (all P2).

### 7. Next implementation phase
**Phase 2 — Project Setup + Design System**, per `17_DEVELOPMENT_ROADMAP.md`: scaffold the React/Vite/Tailwind/shadcn frontend and the Express backend skeleton, configure Vercel, and set up the OpenAI API key as a server-side environment variable.

**STOP — documentation phase complete. Awaiting handoff to implementation.**
