# 11 — Screen Specifications

Each screen: Purpose · Target user · Entry point · Main content · Primary/Secondary CTA · Required data · States (success/error/empty/loading) · Navigation destinations · AI involvement · Mock/functional status · Priority (P0/P1/P2, matching `07_FEATURE_SPECIFICATION.md`).

## 1. Landing / Home (`/`)
- **Purpose:** Orient the citizen instantly around their goal, not EPFO's org chart.
- **Target user:** Any first-time visitor (in the demo: the judge).
- **Entry point:** Root URL.
- **Main content:** Hero headline "What do you need help with?"; 6 goal buttons (Claim my PF, Check my claim, Update my KYC, Transfer my PF, Manage nomination, Raise a grievance) + "I'm not sure — describe it" free-text field; a secondary callout card "Check before you file" promoting readiness check; prototype disclaimer strip.
- **Primary CTA:** Selected goal button → routes accordingly.
- **Secondary CTA:** "Continue as Demo Member" (top-right, persistent).
- **Required data:** none (static + nav).
- **States:** N/A (static); loading state only for the free-text AI-routing submit (spinner + "Understanding your request...").
- **Navigation:** → `/services`, `/claims`, `/profile/kyc`, `/transfer`, `/nomination`, `/grievance`, `/demo-login`.
- **AI involvement:** free-text intent routing only (8.2).
- **Mock/functional:** Fully functional routing; free text uses real OpenAI call with fallback.
- **Priority:** P0.

## 2. Demo Login (`/demo-login`)
- **Purpose:** Instant, credential-free access.
- **Target user:** Judges / anyone trying the prototype.
- **Entry point:** "Continue as Demo Member" link from Home/anywhere.
- **Main content:** 4 persona cards (Scenarios A–D from `10_MOCK_DATA_SPEC.md`) each showing name, one-line situation summary, and a "Continue as [name]" button. No password field anywhere.
- **Primary CTA:** "Continue as [Persona]".
- **Secondary CTA:** none.
- **Required data:** the 4 scenario summaries.
- **States:** none beyond default.
- **Navigation:** → `/dashboard` (with persona loaded into session/local state).
- **AI involvement:** none.
- **Mock/functional:** Fully functional (sets an in-memory/session "current persona").
- **Priority:** P0.

## 3. Services (`/services`)
- **Purpose:** Give a browsable overview of all represented EPFO services (context, not depth).
- **Target user:** Any visitor wanting to see the fuller "product," not just the core feature.
- **Entry point:** Header nav.
- **Main content:** Cards per Priority A/B service from `04_SERVICE_MAP.md`, each linking to its representative page; Priority C items shown as smaller info-only tiles with a "Coming soon"/"Not in this prototype" note where relevant (e.g., UPI/ATM withdrawal).
- **Primary CTA:** Card click → service page.
- **Required data:** service map content.
- **States:** static.
- **Navigation:** → all service pages.
- **AI involvement:** none.
- **Mock/functional:** Static content.
- **Priority:** P1.

## 4. Member Dashboard (`/dashboard`)
- **Purpose:** Post-login home base showing the current persona's situation at a glance.
- **Target user:** Logged-in (demo) member.
- **Entry point:** After Demo Login.
- **Main content:** Persona name/masked UAN; quick KYC status summary (3 chips: Aadhaar/PAN/Bank, each Verified/Not Verified); "Check my claim readiness" primary card; existing claims list (if any, e.g., Scenario D's rejected claim) with a direct "Understand why" link into the Decoder.
- **Primary CTA:** "Check my claim readiness".
- **Secondary CTA:** "View existing claim" (if applicable).
- **Required data:** `member_id`'s full profile + any existing claims.
- **States:** loading (brief, simulated); empty (persona with no claims yet — Scenarios A/B/C before they file).
- **Navigation:** → `/claims/readiness`, `/claims/status`, `/profile/kyc`.
- **AI involvement:** none directly (data display only).
- **Mock/functional:** Fully functional against mock API.
- **Priority:** P0.

## 5. Claims hub (`/claims`)
- **Purpose:** Split entry point between prevention and cure (see `05_INFORMATION_ARCHITECTURE.md` §5.6).
- **Main content:** Two large cards ("Before I file" / "My claim was rejected") + a smaller "Track an existing claim" link.
- **Primary CTA:** either large card.
- **Required data:** none beyond nav.
- **Navigation:** → `/claims/readiness`, `/claims/decoder`, `/claims/status`.
- **AI involvement:** none.
- **Mock/functional:** functional routing.
- **Priority:** P0.

## 6. Claim Readiness intake (`/claims/readiness`)
- **Purpose:** Gather the facts needed to run the rule engine, conversationally.
- **Main content:** Free-text box ("Tell us what you need, in your own words") + progressively-revealed guided questions (5–8) for any fields not confidently extracted (see 8.3): employment status, exit date, approx. service length, Aadhaar/PAN/bank status (simple Yes/No/Not sure), requested amount, category confirmation.
- **Primary CTA:** "Check my readiness" (enabled once required fields are filled).
- **Required data:** builds a `Member Profile` + `Claim Request` object per `10_MOCK_DATA_SPEC.md`.
- **States:** loading ("Checking your details against EPFO's rules..."); error (AI extraction failed → falls back to fully-manual guided form, never blocks the user).
- **Navigation:** → `/claims/readiness/result`.
- **AI involvement:** extraction (8.3).
- **Mock/functional:** Functional; rule engine and AI both live.
- **Priority:** P0.

## 7. Claim Readiness Result (`/claims/readiness/result`)
- **Purpose:** Show the three-state verdict with per-rule detail.
- **Main content:** Large status badge (READY / NEEDS ATTENTION / NOT READY, color-coded per `12_DESIGN_SYSTEM.md`); AI-generated plain-language summary; a card per FAIL/WARNING rule with its own short explanation + "Fix this" button; INFO badges (e.g., auto-settlement eligibility) shown separately, lower visual weight.
- **Primary CTA:** "Fix this" (per issue) or, if READY, "Proceed to submit claim."
- **Required data:** rule engine output array + AI explanation text.
- **States:** loading (brief); the three verdict states themselves are the "states" of this screen.
- **Navigation:** → `/claims/readiness/fix` (per issue), or → mock submission (see Claim Status flow) if READY.
- **AI involvement:** explanation generation (8.4).
- **Mock/functional:** Functional.
- **Priority:** P0.

## 8. Fix Path (`/claims/readiness/fix`, reused by Decoder)
- **Purpose:** Turn a diagnosed issue into a concrete, simulated action.
- **Main content:** Issue title + explanation (carried over); numbered mock steps (e.g., "1. Go to Profile/KYC → 2. Click 'Update Aadhaar' → 3. Simulate verification"); a "Simulate fix" button that actually flips the relevant mock field.
- **Primary CTA:** "Simulate fix" → "Recheck now".
- **Required data:** the specific rule_id/remark_id being fixed.
- **States:** before-fix / after-fix (visually distinct, e.g., a checkmark animation on completion — kept simple, no heavy animation).
- **Navigation:** → back to Result screen (readiness or decoder) with an automatic recheck.
- **AI involvement:** none (deterministic simulation).
- **Mock/functional:** Fully functional simulation.
- **Priority:** P0.

## 9. Rejection Decoder entry (`/claims/decoder`)
- **Purpose:** Entry point for the "cure" journey.
- **Main content:** Text box "Paste your rejection remark" + a fallback "Not sure of the exact wording? Pick the closest one" list of the 8 remark table entries (for accessibility/reliability).
- **Primary CTA:** "Explain this".
- **Required data:** remark text or `remark_id`.
- **States:** loading; "not recognized" state (offers closest 2–3 candidates).
- **Navigation:** → `/claims/decoder/result`.
- **AI involvement:** remark matching (8.5 Step A).
- **Mock/functional:** Functional.
- **Priority:** P0.

## 10. Rejection Decoder Result (`/claims/decoder/result`)
- **Purpose:** Explain + guide the fix, mirroring the Readiness Result screen's visual language for consistency.
- **Main content:** Matched remark's plain-language meaning; AI-personalized explanation; fix checklist → same Fix Path component.
- **Primary CTA:** "Fix this" → Fix Path → "Recheck" → "Ready to resubmit" state.
- **Navigation:** → Fix Path, → mock resubmission → Claim Status.
- **AI involvement:** explanation generation (8.5 Step B).
- **Mock/functional:** Functional.
- **Priority:** P0.

## 11. KYC / Profile (`/profile/kyc`)
- **Purpose:** Show and (simulate) fix KYC state directly, independent of a claim in progress.
- **Main content:** Three status rows (Aadhaar, PAN, Bank+IFSC) each Verified/Not Verified + "Update" action; employer-KYC-approval status row (tagged with the R-06 caveat copy); nomination status reminder (R-12, info-only).
- **Primary CTA:** "Update" per row → mock update flow → "Simulate verification".
- **Required data:** current persona's `kyc` object.
- **States:** loading; success (field flips); the "employer approval pending" row shows an explicit caveat tooltip referencing the conflicting-sources note from `09_RULE_ENGINE_SPEC.md` R-06.
- **Navigation:** → back to whatever screen deep-linked here (Fix Path / Dashboard).
- **AI involvement:** none.
- **Mock/functional:** Functional simulation.
- **Priority:** P0.

## 12. Passbook (`/passbook`)
- **Purpose:** Representative view only.
- **Main content:** A simple contribution-history table (month, employee contribution, employer contribution, interest) using illustrative numbers, plus the 8.25% FY2025-26 rate mentioned as context copy (clearly labeled illustrative).
- **Primary CTA:** none (view-only).
- **AI involvement:** none.
- **Mock/functional:** Static mock table.
- **Priority:** P1.

## 13. Transfer (`/transfer`)
- **Purpose:** Representative card explaining "One Employee One EPF Account" + a short non-functional-beyond-UI flow.
- **Main content:** Explanation text; if `prior_uan_count > 0` for the current persona, a "Start transfer" button that runs a short 2-step mock wizard ending in a "Transfer initiated (simulated)" confirmation.
- **AI involvement:** none.
- **Mock/functional:** Shallow mock flow.
- **Priority:** P1.

## 14. Nomination (`/nomination`)
- **Purpose:** Representative e-Nomination form.
- **Main content:** Simple nominee name/relationship/share % fields; "Submit (simulated)" button; confirmation state.
- **AI involvement:** none.
- **Mock/functional:** Non-functional submit (UI-only confirmation).
- **Priority:** P1.

## 15. Claim Status (`/claims/status`)
- **Purpose:** Track a filed claim; entry to the Decoder if rejected.
- **Main content:** Claim reference; timeline component (per `10_MOCK_DATA_SPEC.md` §10.5) with current stage highlighted; if Rejected, a prominent "Understand why" CTA pre-filled with that claim's `remark_id`.
- **AI involvement:** none directly here (routes into Decoder which is AI-involved).
- **Mock/functional:** Functional against mock claim records.
- **Priority:** P0.

## 16. Grievance (`/grievance`)
- **Purpose:** Representative page explaining EPFiGMS exists as a separate official system, while redirecting the "my claim has a problem" instinct back into Readiness/Decoder where possible.
- **Main content:** Short explainer + external-style link card to (conceptual) EPFiGMS + "Did you mean: check why your claim was rejected?" cross-link.
- **AI involvement:** none.
- **Mock/functional:** Static + cross-link.
- **Priority:** P1.

## 17. Help / FAQ (`/help`)
- **Purpose:** Standard support content.
- **Main content:** FAQ accordion covering "what is this prototype," "is my data real," "which portal is this based on," plus a few EPFO-process FAQs drawn from `02_EPFO_RESEARCH.md`.
- **AI involvement:** none.
- **Mock/functional:** Static.
- **Priority:** P1.

## 18. About / Prototype disclaimer (`/about`)
- **Purpose:** Explicit, judge-facing statement of scope, sourcing, and synthetic-data policy.
- **Main content:** Project pitch; "what's real vs. simulated" table; link to source list (condensed from `SOURCE_INDEX.md`); hackathon context.
- **AI involvement:** none.
- **Mock/functional:** Static.
- **Priority:** P0 (judges will look for this).

## 19. Persistent disclaimer element (not a route — a component)
- **Purpose:** Satisfy the hackathon's "clearly distinguish prototype/mock data from real government services" requirement on every data-bearing screen.
- **Main content:** A slim, always-visible banner/badge: "Prototype · Synthetic Data Only — not affiliated with or connected to the real EPFO."
- **Priority:** P0.
