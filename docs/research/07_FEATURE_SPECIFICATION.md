# 07 — Feature Specification

Classification: **F** = Functional (does something), **NF** = Non-functional (quality attribute). Priority: **P0** (must build), **P1** (should build), **P2** (nice to have).

| Feature | Purpose | User value | Type | Priority |
|---|---|---|---|---|
| Goal-based Home routing | Let citizens start from what they want, not department names | Faster orientation, less confusion | F | P0 |
| Free-text intent routing (AI) | Handle citizens who don't know which button to click | Removes navigation dead-ends | F | P0 |
| Demo persona login | Instant, credential-free access for judges/users | Removes the #1 hackathon-demo friction (auth) | F | P0 |
| Claim Readiness intake (guided Q&A + free text) | Gather the minimum facts needed to check eligibility | Feels conversational, not bureaucratic | F | P0 |
| Deterministic rule engine | Ground truth for pass/warning/fail | Trustworthy, auditable, explainable | F | P0 |
| AI explanation layer | Turn rule outcomes into plain language, personalized | Actually understandable to a non-expert | F | P0 |
| Fix Path component (reused across readiness + decoder) | Turn "why it failed" into "what to do" | Actionability, not just information | F | P0 |
| Rejection Remark Decoder | Explain a specific rejection in plain language | Removes the Google-search/HR-call loop | F | P0 |
| Mock claim submission + status timeline | Show a believable end-to-end result | Completes the journey (not just diagnostics) | F | P0 |
| Recheck loop (readiness ↔ fix ↔ recheck) | Let the state actually change after a "fix" | Demonstrates cause → effect, not a static report | F | P0 |
| KYC/Profile mock view + simulate-fix actions | Support the fix actions referenced above | Makes fixes concrete, not just described | F | P0 |
| Prototype/synthetic-data disclaimer (persistent) | Prevent any real-data confusion | Ethical/hackathon-compliance requirement | NF | P0 |
| Representative service pages (Passbook, Transfer, Nomination, Grievance, Help, About) | Make the redesign feel like a whole product, not one feature | Judges see "a redesigned EPFO," not "a single widget" | F | P1 |
| English/Hindi toggle for AI explanations | Language accessibility | Broader realism and inclusivity | F | P1 |
| Responsive/mobile layout | Usability on judge's phone if used | Accessibility | NF | P1 |
| Sample-scenario quick-start buttons | Instant, no-typing demo path | Demo speed and reliability | F | P1 |
| Claim readiness progress tracker (visual) | Show where the citizen is in the flow | Orientation, reduced anxiety | F | P1 |
| Voice input for free-text intake | Accessibility, novelty | Broader accessibility | F | P2 |
| Downloadable fix checklist (PDF/text) | Offline reference | Convenience | F | P2 |
| "Rejections avoided" style stat visualization | Context/impact framing | Judge narrative support | F | P2 |
| Extra animation/motion polish | Visual delight | Demo polish | NF | P2 |
