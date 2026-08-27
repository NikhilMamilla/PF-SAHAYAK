# 16 — Testing Plan

## Functional testing
- All 4 sample scenarios (`10_MOCK_DATA_SPEC.md` §10.4) run end-to-end through both the Readiness journey and, for Scenario D, the Decoder journey, producing the expected overall_status and rule breakdown each time.
- Fix Path → Recheck actually changes the underlying mock field and the rule engine reflects it on recheck (no stale-state bugs).
- Claim Status timeline correctly branches to Settled vs. Rejected based on the final rule-engine check at `/api/submit-claim`, not merely on client-side assumption.

## Rule-engine testing (unit tests, no HTTP/AI involved)
- One unit test per rule (R-01–R-12) with a minimal profile that isolates that rule's PASS and FAIL/WARNING branches.
- A combined test for each of the 4 sample scenarios asserting the exact expected `overall_status` and rule list.
- A regression test asserting that R-06, R-09, and R-10 (the NEEDS VERIFICATION / CONFLICTING rules) never return `FAIL` — only `WARNING` or `INFO` — enforcing the verification policy from `09_RULE_ENGINE_SPEC.md` at the code level, not just in documentation.

## AI testing
- Extraction endpoint tested against 5–10 varied free-text phrasings (different tenses, Hinglish mixing, vague phrasing) to confirm reasonable field extraction or a graceful `notes_for_followup` fallback rather than a wrong silent guess.
- Explanation endpoint tested to confirm it never asserts a rule status it wasn't given (spot-check outputs against the input rule array).
- Remark-decoder tested against: (a) exact matches to the 8 table entries, (b) paraphrased/misspelled variants, (c) a deliberately unrelated input (e.g., "my pizza order was cancelled") to confirm the "not recognized, here are close candidates" path fires instead of a hallucinated explanation.
- Fallback path tested by deliberately disabling the OpenAI key locally to confirm all 3 AI endpoints degrade to template/keyword behavior without crashing.

## UI / responsive testing
- All 19 screens (`11_SCREEN_SPECIFICATIONS.md`) checked at a mobile width (~375px) and a standard desktop width, confirming no overflow/truncation, especially for Hindi-language text.
- Status badge color/label/icon combination checked for a colorblind-safe reading (label+icon must remain distinguishable without color).

## API testing
- Each endpoint in `14_API_SPECIFICATION.md` tested for its documented success and error-case responses (invalid member_id, invalid category, low-confidence decode, forced AI failure).
- Basic load/latency sanity check (a handful of concurrent requests) to make sure the demo won't visibly stall if 2–3 judges try it at once.

## Demo testing (rehearsal)
- Full run-through of `15_DEMO_FLOW.md`'s scripted 2-minute flow, timed, at least twice before the deadline — once on presenter's own device, once on a different device/network to catch environment-specific issues.
- Explicit test of the "judge types their own free text" open portion with a few adversarial/off-script inputs (empty string, a very long paste, a completely unrelated sentence) to confirm no crash and a sensible fallback message.

## Known failure cases to explicitly handle (not just "hope it works")
- OpenAI API timeout/rate limit during judging → falls back per `08_AI_ARCHITECTURE.md` §8.6.
- Judge refreshes the page mid-flow → in-memory session state resets gracefully to Dashboard, not a broken blank screen (acceptable UX for a hackathon prototype, but must not error).
- Judge picks a persona, then a different browser tab picks a different persona → each session/tab keeps its own persona state (no shared/global mutation bugs from the in-memory mock store).
