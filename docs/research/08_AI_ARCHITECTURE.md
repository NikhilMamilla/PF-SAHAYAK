# 08 — AI Architecture

## 8.1 Core principle
```
Citizen input (free text / selections)
        ↓
 [1] OpenAI — EXTRACTION
        ↓
   Structured data (fixed schema)
        ↓
 [2] Deterministic rule engine (plain JS/TS, no model call)
        ↓
   Rule outcomes: { rule_id, status: PASS|WARNING|FAIL, ... }
        ↓
 [3] OpenAI — EXPLANATION
        ↓
   Citizen-facing plain-language response (EN/HI)
```
AI never decides PASS/WARNING/FAIL. AI only (a) converts free text → structured fields, and (b) converts rule outcomes → natural language. This is safer and more defensible than "an LLM decides your eligibility" because:
- The eligibility logic is inspectable, testable, and versionable independent of model behavior/drift.
- The explanation step can be constrained ("only explain the following rule_ids and their given status; do not assert other eligibility facts"), reducing hallucination risk.
- If OpenAI is unavailable, the rule engine still functions with a template-based fallback explanation (see 8.6).

## 8.2 AI use case 1 — Intent detection (Home routing)
- **Input:** free-text string from the "I'm not sure" home entry.
- **Output (strict JSON):** `{ "intent": "claim" | "transfer" | "kyc" | "nomination" | "grievance" | "status" | "unclear", "confidence": 0-1 }`
- **Guardrail:** if `confidence < 0.6` or `intent == "unclear"`, show a single clarifying question with 4 buttons instead of re-prompting the model blindly.

## 8.3 AI use case 2 — Claim intake extraction
- **Input:** free-text goal description (e.g., "I left my job recently and want to claim my PF") + any guided-question answers already given.
- **Output (strict JSON), matching the Member Profile schema in `10_MOCK_DATA_SPEC.md`:**
```json
{
  "claim_intent": "withdrawal",
  "stated_category_guess": "essential_needs | housing | special_circumstances | full_settlement | unclear",
  "employment_status": "employed | recently_exited | long_term_unemployed | unclear",
  "exit_date_iso": "YYYY-MM-DD | null",
  "approx_service_months": "number | null",
  "notes_for_followup": ["fields the model could not confidently extract"]
}
```
- Any field the model could not confidently extract is left null and surfaced as a guided follow-up question — the UI never silently guesses.

## 8.4 AI use case 3 — Eligibility explanation generation
- **Input:** the rule engine's structured output array (rule_id, status, category, member-facing short label) + the member's own stated goal text, for tone/personalization only (not for re-deciding anything).
- **System-prompt constraint (paraphrased, not verbatim prompt text):** "You will be given a list of rule evaluation results. Explain only these results, in the citizen's own words/situation, in plain [English/Hindi]. Do not state or imply any eligibility fact that is not present in the given results. If asked something outside the given results, say this check doesn't cover that and suggest checking the official EPFO portal."
- **Output:** a short (3–6 sentence) overall summary + one short explanation per FAIL/WARNING rule + the associated fix-path label to link to.

## 8.5 AI use case 4 — Rejection remark decoding
- **Input:** free-text or selected rejection remark.
- **Step A (matching):** OpenAI maps the input to the closest `remark_id` in the fixed remark table (`10_MOCK_DATA_SPEC.md`), returning `{ "matched_remark_id": "...", "confidence": 0-1 }`. If confidence is low, the response explicitly says the remark isn't recognized and offers the closest 2–3 candidates for the citizen to pick from, rather than fabricating an explanation.
- **Step B (explanation):** same explanation-generation pattern as 8.4, grounded only in the matched table entry's authored explanation + fix steps.

## 8.6 Fallback behavior (no AI available / rate-limited / demo offline-safety)
- Each of the 3–4 sample scenarios has its AI-generated explanation **pre-computed and cached** at build time, so the scripted demo path never depends on a live OpenAI call during judging.
- If a live call fails for a citizen's own free-text input, the UI falls back to a template string built directly from the rule engine's structured output (less personalized, but never blank/broken).

## 8.7 Language support
- English and Hindi are both first-class output languages for AI use cases 3 and 4, controlled by a UI toggle, passed as an explicit parameter into the explanation prompt (not auto-detected from input, to keep behavior predictable for the demo).

## 8.8 What AI explicitly must NOT do (guardrails)
- Must not assert a citizen "is eligible" or "is rejected" — only the rule engine's PASS/WARNING/FAIL is authoritative.
- Must not invent EPFO rules, thresholds, or form numbers not present in `09_RULE_ENGINE_SPEC.md`.
- Must not request or process real Aadhaar numbers, UAN, bank details, or any real PII — all inputs are treated as demo/synthetic regardless of what the citizen types (the UI copy explicitly asks for illustrative info only, per `01_HACKATHON_REQUIREMENTS.md` security rules).
- Must not claim certainty on any of the items flagged NEEDS VERIFICATION in `02_EPFO_RESEARCH.md` / `09_RULE_ENGINE_SPEC.md` — the explanation layer is instructed to add a soft caveat on those specific rules only (e.g., "this depends on your exact case — the official portal is the final word here").
