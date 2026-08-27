# 02 — EPFO Research (Current Ecosystem)

**Research date:** 27 August 2026. All findings below are from web research conducted at documentation time — see `SOURCE_INDEX.md` for full URL list and per-source notes.

## 2.1 Current EPFO ecosystem — portals

EPFO does not have one single citizen-facing site; it has several, and confusion about "which portal for which task" is itself a real pain point:

| Portal | Purpose | Notes |
|---|---|---|
| `unifiedportal-mem.epfindia.gov.in` (UAN Member e-Sewa) | Member login, claims, KYC, passbook, nomination, service history | The main member portal. |
| `epfindia.gov.in` | Main corporate/informational EPFO site | Circulars, notices, office locator, forms downloads. |
| `epfigms.gov.in` | EPFiGMS — EPFO's dedicated internal grievance system | Distinct from CPGRAMS; used for "Register Grievance." |
| UMANG App | Mobile aggregator; EPFO services incl. UAN allotment via face authentication, passbook, claim tracking | UAN allotment via Aadhaar Face Authentication now happens **only** through UMANG — direct UAN allotment via the web portal has been discontinued. |
| Employer portal (separate) | Employer-side ECR filing, KYC approval | Out of scope for this prototype (member-facing only). |

**Confidence:** VERIFIED (portal existence/URLs) — MULTIPLE independent sources agree. **Source tier:** Level 2–3 (portal pages + reputable explainer sites); the portal URLs themselves were fetched directly.

## 2.2 Major recent change: EPF Scheme, 2026 ("EPFO 3.0")

This is the single most important finding for rule design. The Central Board of Trustees (CBT), chaired by the Labour Minister, approved a major overhaul (reported as approved 13 October 2025, rolling out through 2026) that **changes the exact rules an EPFO-rebuild prototype should encode.** Multiple independent finance/HR publications (Bajaj Finserv, HDFC Bank, Zoho Payroll, StartupTalky, JM Financial Services, SMC Insurance, Tribune) report the same core changes, which gives reasonable cross-source confidence — **but none of these are the primary EPFO/CBT circular itself**, so exact numeric thresholds are marked NEEDS VERIFICATION against the official gazette/circular before being hard-coded as unconditional truth in a production system. For a hackathon prototype this level of confidence (multiple independent, consistent secondary sources) is treated as **sufficient to build a labeled, clearly-a-prototype demo**, per the confidence framework in `09_RULE_ENGINE_SPEC.md`.

**Confirmed-with-high-cross-source-confidence changes:**
- The previous **13 partial-withdrawal grounds are consolidated into 3 categories**: *Essential Needs* (illness, education, marriage), *Housing Needs* (purchase, construction, renovation, loan repayment), *Special Circumstances* (calamities, retrenchment/unemployment, related unforeseen hardship).
- **Auto-settlement limit raised from ₹1 lakh to ₹5 lakh**, with a target processing time cited as "within 3 working days" (one source says "under 72 hours") for KYC-compliant accounts.
- **Minimum service requirement for partial withdrawal standardized to 12 months** (replacing the earlier varying 3/5/7-year requirements per category).
- **25% minimum balance** must remain in the account after any partial withdrawal.
- **Employer attestation removed for most online claims** where the UAN is Aadhaar-linked and KYC was previously verified by any employer — **however, one source (futurexsolutions) states auto-settlement still requires the *employer* to have digitally approved KYC, and describes incomplete employer-side KYC approval as now the most common 2026 rejection cause.** These two claims are in tension (member-side "no attestation needed" vs. employer-side "KYC approval still gates auto-settlement"). **Flag: CONFLICTING SOURCES — encode both sides as separate, clearly-labeled rule conditions (see Rule R-06 in `09_RULE_ENGINE_SPEC.md`), do not silently pick one.**
- **Full/final settlement** available at retirement (55+), permanent disability, retrenchment, or migration abroad; numeric details of the unemployment waiting period **conflict across sources** (one source: "75% after 1 month unemployment, 100% after 2 months"; another: "75% immediately after job loss, remaining 25% after one year"; another: "premature EPF withdrawal period changed from 2 months to 12 months"). **Flag: NEEDS VERIFICATION** — for the prototype, present this as a range/example rather than a single hard number, and label it as illustrative.
- **EPS (pension) component has a separate 36-month waiting period** before withdrawal after leaving employment (a change from an earlier 2-month rule cited by one source). **Flag: NEEDS VERIFICATION.**
- **Form 121 has reportedly replaced Forms 15G/15H** (for TDS declarations on withdrawal). **Flag: NEEDS VERIFICATION** — low priority for the prototype (tax-declaration forms are not in our MVP scope).
- **UPI-based withdrawal and PF-linked ATM cards** are being rolled out but were **not nationwide as of July 2026**, per one dedicated explainer. **Decision: do NOT build these as a working mock flow — represent them only as a "Coming Soon" informational card**, so the prototype doesn't imply a capability EPFO itself hasn't fully shipped.
- **UAN allotment**: direct allotment via the web portal has been **discontinued**; new allotment happens via Aadhaar-based Face Authentication on the UMANG app. (Source: fetched directly from the official member portal page.) **Confidence: VERIFIED** (primary-ish source: the portal's own banner text).
- **E-Nomination is now mandatory** under the EPF Scheme, 2026, and can be filed/updated during service. (Same source as above.) **Confidence: VERIFIED.**

**Design implication:** Do **not** expose "Form 19 / 10C / 31" terminology to citizens in the UI (see `05_INFORMATION_ARCHITECTURE.md` and the warning in the original brief). Multiple current sources already refer to "Composite EPFO Forms" as an umbrella citizen-facing term, and the 2026 scheme reorganizes withdrawal purpose into the 3 categories above — reinforcing a "Claim my PF" → purpose-first, not form-number-first, design.

## 2.3 KYC / Aadhaar / bank requirements (current)

Consistently reported across sources: a member's UAN must be **Aadhaar-seeded**, **PAN-linked**, and have a **verified bank account + IFSC** for auto-settlement and for any future UPI/ATM access. Members without complete KYC are explicitly excluded from the faster/auto-settlement paths. **Confidence: VERIFIED** (converging, consistent across 5+ independent sources).

## 2.4 Grievance handling

EPFO grievances are handled through **EPFiGMS** (`epfigms.gov.in`), a dedicated system distinct from the general CPGRAMS platform, with a "Register Grievance" flow. **Confidence: VERIFIED** (fetched from source page).

## 2.5 Interest rate (context only, not a claim-eligibility rule)

8.25% p.a. for FY 2025–26, as recommended by the CBT at its 239th meeting (2 March 2026 per one source), pending Ministry of Finance ratification. **Not used as a hard rule** in this prototype — mentioned only for realism in passbook mock data. **Confidence: MODERATE** (single detailed source; treat CBT meeting number/date as illustrative, not load-bearing).

## 2.6 What we are intentionally NOT re-verifying against a primary government PDF

Given the 1.5-day build window, we treat the cross-source-consistent items above (3 categories, 12-month service rule, 25% retention, ₹5 lakh auto-settlement limit) as **safe to encode into a clearly-labeled prototype**, while explicitly not claiming production accuracy. Any numeric threshold marked NEEDS VERIFICATION above is either (a) not hard-coded as a pass/fail gate, or (b) hard-coded but visibly labeled "example threshold" in the UI copy — never presented as a certified legal fact. This is a documentation-level decision, not an oversight — see `09_RULE_ENGINE_SPEC.md` §"Verification Policy."
