# 15 — Demo Flow (2-minute judge script)

## Demo account
"Continue as Demo Member" → judge picks a persona. Recommended default for the scripted walkthrough: **Scenario B (Priya Nair — one important issue)**, because it shows a real, single, clearly-fixable FAIL without the extra complexity of Scenario C, and is faster than Scenario A (which has nothing to fix and would make for a shorter, less impressive demo).

## Scripted 2-minute flow

**0:00–0:10 — Hook**
Land on Home. Say the one-line pitch: "EPFO redesigned around what citizens want to accomplish — with AI that checks your claim before it fails, and explains it if it already did."

**0:10–0:20 — Demo access**
Click "Continue as Demo Member" → pick Priya Nair. Land on Dashboard — point out the KYC chip already showing a gap.

**0:20–0:40 — Intake**
Click "Check my claim readiness." Type free text: *"I left my job recently and want to claim my PF."* Show the guided follow-up questions appearing only for fields the AI couldn't confidently extract — emphasize this is not a 20-field form.

**0:40–0:55 — Readiness Result**
Result appears: **NOT READY**, with R-01 (Aadhaar not seeded) flagged in plain language, personalized to her stated situation. Point out the AI-generated-explanation label (honesty affordance from the design system).

**0:55–1:15 — Fix Path**
Click "Fix this." Show the simple mock steps → "Simulate fix" → field flips to Verified.

**1:15–1:25 — Recheck**
Click "Recheck" → status flips to **READY**, including the auto-settlement INFO badge (₹5 lakh threshold) as a nice, current-and-specific detail.

**1:25–1:35 — Mock submission**
"Proceed to submit claim" → Claim Status timeline appears, ending at Settled.

**1:35–1:55 — Decoder (the second half of the product)**
Switch personas quickly (or use a pre-loaded second tab) to Sunita Reddy (Scenario D), whose claim is already Rejected. Click "Understand why" → Decoder Result shows the plain-language translation of "Employer approval pending," with the fix checklist.

**1:55–2:00 — Close**
Return to tagline: "Understand. Check. Fix. Claim." State the differentiation line from `03_EXISTING_UX_ANALYSIS.md`: static blog explainers exist, but not an interactive, personalized, pre-submission check plus decoder.

## Judge interaction allowance
After the scripted 2 minutes, invite the judge to type their own free text into either the Readiness intake or the Decoder — both must handle off-script input gracefully (per `08_AI_ARCHITECTURE.md` fallback rules), since judges frequently deviate from a script to test robustness.

## Backup demo flow (if live OpenAI call fails or network is unreliable at the venue)
- All 4 scenarios have their AI explanation text **pre-cached at build time** (per `08_AI_ARCHITECTURE.md` §8.6), so the entire scripted flow above can run end-to-end even with zero live API calls, using the cached explanation text instead. Only the "let the judge type their own free text" portion depends on a live call — if that fails, gracefully fall back to the template-string explanation and say so plainly ("here's the rule-based explanation — the AI layer would normally personalize this further").
- Have a local/offline build or screen recording as a last-resort fallback for total connectivity failure at the venue.
