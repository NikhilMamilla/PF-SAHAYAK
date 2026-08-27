# 14 — API Specification

All endpoints are served by the single Express backend described in `13_TECHNICAL_ARCHITECTURE.md`. All request/response bodies use the schemas defined in `10_MOCK_DATA_SPEC.md`.

## POST /api/intake
- **Purpose:** Extract structured claim-intake fields from free text + any already-known guided answers.
- **Request:**
```json
{ "member_id": "demo-001", "free_text": "I left my job recently and want to claim my PF", "known_answers": { } }
```
- **Response:**
```json
{
  "extracted": {
    "claim_intent": "withdrawal",
    "stated_category_guess": "special_circumstances",
    "employment_status": "recently_exited",
    "exit_date_iso": null,
    "approx_service_months": null,
    "notes_for_followup": ["exit_date_iso", "approx_service_months", "kyc.aadhaar_seeded"]
  }
}
```
- **Validation:** `free_text` required, max ~500 chars; `member_id` must exist in mock data.
- **Error cases:** `400` invalid member_id; `502` if OpenAI call fails → response includes `"fallback": true` and a minimal extraction based on keyword matching so the UI can still proceed to guided questions.
- **AI involvement:** Yes — extraction call (8.3).

## POST /api/check-eligibility
- **Purpose:** Run the deterministic rule engine and generate the plain-language explanation.
- **Request:**
```json
{ "member_id": "demo-001", "claim": { "category": "special_circumstances", "requested_amount": 150000, "includes_eps_component": false } }
```
- **Response:**
```json
{
  "overall_status": "READY",
  "rules": [
    { "rule_id": "R-01", "status": "PASS", "label": "Aadhaar linked to UAN" },
    { "rule_id": "R-08", "status": "INFO", "label": "Eligible for fast-track auto-settlement" }
  ],
  "explanation": {
    "summary": "Your claim looks ready to file...",
    "per_rule": { "R-08": "Because your amount is under ₹5 lakh and your KYC is complete, this should auto-settle quickly." }
  }
}
```
- **Validation:** `member_id` and `claim.category` required and must be valid enum values.
- **Error cases:** `400` invalid category; `502` if OpenAI explanation call fails → falls back to template strings built directly from `rules[]` (per 8.6), `"ai_generated": false` flag included so the frontend can show a slightly different (still honest) label if desired.
- **AI involvement:** Yes — explanation generation (8.4); rule evaluation itself is NOT an AI call (pure function).

## POST /api/decode-remark
- **Purpose:** Match free text/selected remark to the fixed remark table and explain it.
- **Request:**
```json
{ "member_id": "demo-004", "remark_text": "Your claim could not be processed: KYC not verified" }
```
- **Response:**
```json
{
  "matched_remark_id": "RMK-01",
  "confidence": 0.93,
  "explanation": "This means one or more of your Aadhaar, PAN, or bank details aren't confirmed yet...",
  "fix_steps": ["Go to Profile/KYC", "Check which field shows 'Not Verified'", "Update it and simulate verification"]
}
```
- **Validation:** `remark_text` required (or `remark_id` if selected from the fallback list).
- **Error cases:** if `confidence < 0.6`, response instead returns `"matched_remark_id": null, "candidates": ["RMK-01","RMK-03","RMK-07"]` and the UI asks the citizen to pick one — never fabricates an explanation for an unrecognized remark.
- **AI involvement:** Yes — matching (8.5 Step A) + explanation (8.5 Step B).

## POST /api/submit-claim
- **Purpose:** Mock submission; re-runs the rule engine one final time and returns Approved/Rejected.
- **Request:**
```json
{ "member_id": "demo-001", "claim": { "category": "special_circumstances", "requested_amount": 150000 } }
```
- **Response:**
```json
{ "claim_id": "clm-1002", "result": "Approved", "timeline": ["Submitted", "Under Examination", "Settled"] }
```
- **Validation:** should generally only be reachable once `overall_status == READY` from `/check-eligibility`, but the endpoint independently re-validates rather than trusting client state.
- **Error cases:** if rules would actually FAIL (e.g., client-side state went stale), returns `"result": "Rejected"` with an attached `remark_id`, demonstrating the honesty of the simulation rather than silently allowing an invalid submission.
- **AI involvement:** none (pure rule re-check + mock timeline).

## GET /api/sample-scenarios
- **Purpose:** Power the Demo Login persona picker.
- **Response:** array of the 4 scenario summaries from `10_MOCK_DATA_SPEC.md` §10.4 (`member_id`, `display_name`, one-line situation, thumbnail status).
- **AI involvement:** none.

## Cross-cutting
- All endpoints return a consistent error envelope: `{ "error": { "code": "...", "message": "..." } }` on failure.
- All AI-touching endpoints (`intake`, `check-eligibility`, `decode-remark`) accept an optional `"lang": "en" | "hi"` parameter (default `"en"`), per `08_AI_ARCHITECTURE.md` §8.7.
