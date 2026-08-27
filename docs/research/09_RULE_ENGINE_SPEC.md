# 09 — Rule Engine Specification

## Verification policy
Four prototype-status labels are used, per the original brief:
- **VERIFIED — SAFE TO IMPLEMENT**: consistent across multiple independent sources and/or confirmed on an official EPFO-operated page directly.
- **PARTIALLY VERIFIED — USE WITH CAUTION**: consistent across multiple independent secondary (finance/HR content) sources, but not confirmed against a primary EPFO/CBT circular in this research pass. Safe to encode as a **rule**, but the AI explanation layer must add a soft caveat (see `08_AI_ARCHITECTURE.md` §8.8), and UI copy should say "example rule" where numeric.
- **NEEDS VERIFICATION**: sources actively conflict on the exact number. Encode only as a **WARNING-level, informational** rule (never a hard FAIL), with UI copy explicitly saying "this varies by case — confirm on the official portal."
- **OUTDATED — DO NOT IMPLEMENT**: superseded by the EPF Scheme, 2026 changes (e.g., the old 13-category withdrawal list, the old 2-month EPS waiting period, direct UAN allotment via the web portal).

## Rule inventory

### R-01 — Aadhaar seeded to UAN
- **Description:** UAN must be Aadhaar-seeded for auto-settlement / most online claims.
- **Source:** Multiple independent 2026 explainers, consistent. See `SOURCE_INDEX.md` #7–#9.
- **Applicable to:** all claim categories.
- **Required input:** `kyc.aadhaar_seeded: boolean`
- **Condition:** FAIL if `false`; PASS if `true`.
- **Recommended action:** "Link/verify your Aadhaar with your UAN in Profile/KYC."
- **User-facing explanation:** "Your PF account isn't yet linked to your Aadhaar. Most online claims — including yours — need this before they can be processed automatically."
- **Confidence / status:** VERIFIED.

### R-02 — PAN linked
- **Description:** PAN must be linked and verified.
- **Source:** Same cluster of sources as R-01.
- **Required input:** `kyc.pan_linked: boolean`
- **Condition:** FAIL if `false`.
- **Confidence / status:** VERIFIED.

### R-03 — Bank account + IFSC verified
- **Description:** A verified bank account with correct IFSC must be linked, for fund credit.
- **Source:** Consistent across multiple sources (see `02_EPFO_RESEARCH.md` §2.3).
- **Required input:** `kyc.bank_verified: boolean`
- **Condition:** FAIL if `false`; WARNING if `bank_ifsc_mismatch: true`.
- **Confidence / status:** VERIFIED.

### R-04 — Minimum 12 months' service for partial withdrawal
- **Description:** Under the EPF Scheme, 2026, partial withdrawals require 12 months of service (standardized, replacing earlier 3/5/7-year rules).
- **Source:** Cross-source consistent (Bajaj Finserv, HDFC Bank, Zoho Payroll, SMC Insurance, StartupTalky — see `SOURCE_INDEX.md` #10–#15). Not confirmed against a primary CBT circular in this pass.
- **Required input:** `profile.approx_service_months: number`, `claim.category != 'full_settlement'`
- **Condition:** FAIL if `approx_service_months < 12` for a partial-withdrawal category.
- **Confidence / status:** PARTIALLY VERIFIED.

### R-05 — 25% minimum balance retention
- **Description:** At least 25% of eligible balance must remain after a partial withdrawal.
- **Source:** Same cluster as R-04.
- **Required input:** `claim.requested_amount`, `profile.total_balance`
- **Condition:** FAIL if `requested_amount > 0.75 * total_balance` for a partial-withdrawal category.
- **Confidence / status:** PARTIALLY VERIFIED.

### R-06 — Employer KYC approval for auto-settlement (CONFLICTING SOURCES)
- **Description:** One source states employer attestation is removed for most online claims if the UAN is Aadhaar-linked and KYC was *previously* verified by any employer. Another source states auto-settlement still requires the *employer* to have digitally approved KYC, and calls incomplete employer-side approval the most common 2026 rejection cause.
- **Source:** Conflicting — see `SOURCE_INDEX.md` #10 vs #16.
- **Required input:** `kyc.employer_kyc_approved: boolean | 'unknown'`
- **Condition:** WARNING (never hard FAIL) if `employer_kyc_approved != true` — copy explicitly says this requirement may or may not apply to the citizen's specific case.
- **Confidence / status:** NEEDS VERIFICATION — encoded as WARNING only, per policy.

### R-07 — Claim category matches stated purpose
- **Description:** The citizen's stated reason must map to one of the three EPF Scheme, 2026 categories (Essential Needs / Housing Needs / Special Circumstances) or to Full Settlement (exit-based) — not to legacy form numbers.
- **Source:** Cross-source consistent on the 3-category restructuring (see `02_EPFO_RESEARCH.md` §2.2); the mapping table itself is our own deterministic design decision, not a claimed government fact.
- **Required input:** `claim.stated_reason_category`
- **Condition:** WARNING if the AI-extracted category guess conflicts with a citizen's explicit follow-up answer (prompts a re-confirm); FAIL is never issued purely on category choice — this is a routing rule, not an eligibility rule.
- **Confidence / status:** VERIFIED (as a design/mapping decision — see `05_INFORMATION_ARCHITECTURE.md`).

### R-08 — Auto-settlement threshold (₹5 lakh)
- **Description:** Claims up to ₹5 lakh, with complete KYC, are eligible for fast auto-settlement (~3 working days per one source).
- **Source:** Cross-source consistent (see `SOURCE_INDEX.md` #10–#13).
- **Required input:** `claim.requested_amount`, all KYC rules (R-01–R-03) = PASS
- **Condition:** INFO badge "Eligible for fast-track auto-settlement" if amount ≤ ₹5,00,000 and R-01–R-03 all PASS; otherwise INFO badge "May require manual review."
- **Confidence / status:** PARTIALLY VERIFIED.

### R-09 — Unemployment waiting period for full settlement (NEEDS VERIFICATION)
- **Description:** Sources conflict on the exact unemployment waiting period/percentage split for full settlement (75%/1 month + 100%/2 months, vs. 75% immediate + 25% after 1 year, vs. a flat 12-month premature-withdrawal period).
- **Source:** Conflicting — see `SOURCE_INDEX.md` #12, #14, #17.
- **Required input:** `profile.months_since_exit`
- **Condition:** WARNING-only informational note is shown whenever `claim.category == 'full_settlement'` and `months_since_exit` is present — the exact numeric example shown is explicitly labeled "illustrative example, confirm exact rule on the official portal."
- **Confidence / status:** NEEDS VERIFICATION.

### R-10 — EPS (pension) 36-month waiting period (NEEDS VERIFICATION)
- **Description:** One source states EPS withdrawal now requires 36 months post-exit (changed from an earlier 2-month rule).
- **Source:** Single source, not cross-verified — see `SOURCE_INDEX.md` #14.
- **Required input:** `claim.includes_eps_component: boolean`
- **Condition:** WARNING-only informational note when `includes_eps_component == true`.
- **Confidence / status:** NEEDS VERIFICATION.

### R-11 — Multiple/unmerged UAN
- **Description:** A member with PF balances under more than one UAN (from different employers) commonly experiences claim complications until transferred/merged.
- **Source:** Consistent with "One Employee One EPF Account" framing across sources.
- **Required input:** `profile.prior_uan_count: number`
- **Condition:** WARNING if `prior_uan_count > 0` and not yet transferred — links to the Transfer representative page.
- **Confidence / status:** VERIFIED (as a general, well-documented pattern).

### R-12 — E-Nomination filed (compliance reminder, not a claim blocker)
- **Description:** E-Nomination is mandatory under the EPF Scheme, 2026.
- **Source:** Fetched directly from the official member portal banner text.
- **Required input:** `profile.nomination_filed: boolean`
- **Condition:** INFO-only reminder (never blocks a claim) if `false`.
- **Confidence / status:** VERIFIED.

## Rule engine implementation notes (for the coding agent)
- Implement as a pure function: `evaluateClaim(memberProfile, claimRequest) → RuleResult[]`, where each `RuleResult = { rule_id, status: 'PASS'|'WARNING'|'FAIL', label, source_confidence }`.
- No network/AI calls inside this function — fully synchronous and unit-testable (see `16_TESTING_PLAN.md`).
- Overall readiness state derivation: `NOT READY` if any FAIL exists; `NEEDS ATTENTION` if no FAIL but ≥1 WARNING; `READY` if all PASS/INFO.
- Keep the rule table itself in one JSON/TS config file (not scattered across components) so it stays easy to audit against this document.
