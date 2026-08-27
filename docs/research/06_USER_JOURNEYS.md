# 06 — User Journeys

## 6.1 Main journey (entry / intent routing)
```
Citizen arrives at Home
  ↓
Sees "What do you need help with?" + goal buttons
  ↓
Clicks a goal button (deterministic route) OR types free text (AI-routed)
  ↓
If free text: OpenAI intent-classification call maps text → one of the
  known goals {claim, transfer, kyc, nomination, grievance, status, unclear}
  ↓
Routes to the matching section
```
If intent is "unclear" after one AI attempt, the system asks one clarifying question (single-select buttons, not open-ended), never loops silently.

## 6.2 Claim Readiness journey (prevention)
```
Citizen on Home or Claims hub clicks "Check my readiness before I file"
  ↓
PF Sahayak intake: free-text goal description
  ("I left my job recently and want to claim my PF")
  ↓
OpenAI extracts structured fields:
  { claim_intent, employment_status, exit_date_known, approx_service_months,
    stated_reason_category }
  ↓
System asks 5–8 short guided follow-up questions to fill any fields
  the extraction couldn't confidently determine (KYC status, Aadhaar-seeding,
  bank verification, prior UAN count)
  ↓
Deterministic rule engine (09_RULE_ENGINE_SPEC.md) evaluates the structured
  profile against the applicable category's rules
  ↓
Result: READY / NEEDS ATTENTION / NOT READY
  (per-rule pass/warning/fail, not just one blended verdict)
  ↓
OpenAI generates a plain-language explanation of the overall result and
  each failing/warning rule, referencing the citizen's own stated situation
  ↓
For each NEEDS ATTENTION / NOT READY item → "Fix this" link
  ↓
Fix Path screen: step-by-step mock actions (e.g., "Link Aadhaar to UAN" →
  simulated confirmation)
  ↓
"Recheck" re-runs the rule engine against the updated (simulated) profile
  ↓
When all rules pass → READY state → "Proceed to mock submission"
  ↓
Mock Claim Submission → mock Claim Status entry created
  ↓
Claim Status screen shows a timeline (Submitted → Under Review → Settled)
```

## 6.3 Rejection Decoder journey (cure)
```
Citizen on Claims hub clicks "My claim was rejected"
  ↓
Decoder intake: paste a remark (free text) OR pick from a short list of
  common remarks (accessibility fallback if the citizen doesn't have
  exact wording)
  ↓
OpenAI maps the input to the closest entry in the fixed remark-meaning
  table (09_RULE_ENGINE_SPEC.md / 10_MOCK_DATA_SPEC.md) — if no confident
  match, it says so honestly rather than inventing a meaning
  ↓
Result: plain-language "what this means" + "why this usually happens" +
  a fix checklist (reuses the same Fix Path component as 6.2)
  ↓
"Recheck" → simulated "Ready to resubmit" state
  ↓
Mock resubmission → mock Claim Status timeline
```

## 6.4 KYC journey (supporting)
```
Citizen (from Home, Dashboard, or a Fix Path link) opens Profile/KYC
  ↓
Sees mocked current KYC state per field: Aadhaar seeding, PAN link,
  bank + IFSC verification — each shown as Verified / Not Verified / Pending
  ↓
Clicks "Update" on a Not Verified field → short mock form → "Simulate
  verification" → field flips to Verified (with a brief simulated delay,
  not instant, to feel realistic)
  ↓
If arrived via a Fix Path deep link, "Return to my claim check" button
  re-runs the readiness/decoder recheck automatically
```

## 6.5 Claim status journey (supporting)
```
Citizen opens Claims hub → "Track an existing claim"
  ↓
Enters a mock claim reference (or picks from demo persona's existing
  claims) → sees a timeline component with the current stage highlighted
  ↓
If stage = Rejected → direct CTA into the Rejection Decoder, pre-filled
  with that claim's mock rejection remark
```

## 6.6 Demo journey (judge-facing — see 15_DEMO_FLOW.md for the scripted version)
```
Judge opens the public URL
  ↓
Clicks "Continue as Demo Member" → picks a persona (Scenario A/B/C/D,
  see 10_MOCK_DATA_SPEC.md)
  ↓
Lands on Dashboard with that persona's data pre-loaded
  ↓
Judge is free to explore Claim Readiness and/or Rejection Decoder with
  either the persona's pre-set situation or their own free-text input
```
