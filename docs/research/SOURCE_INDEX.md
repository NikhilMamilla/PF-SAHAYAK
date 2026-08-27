# SOURCE_INDEX.md

Research conducted 27 August 2026 via live web search. Source-tier key: **L1** official EPFO/government primary source; **L2** official government portal/notification page (fetched directly, but not the specific circular text itself); **L3** reputable secondary source (established financial institution, payroll/HR compliance publisher, mainstream news); **L4** SEO/aggregator/unofficial explainer site. Per the research brief, L3/L4 are never treated as sole authority for a hard government rule — see the confidence labels in `02_EPFO_RESEARCH.md` and `09_RULE_ENGINE_SPEC.md`.

| # | Source | URL | Tier | Age (approx., as reported by search) | Used for |
|---|---|---|---|---|---|
| 1 | UAN Member Portal (EPFO) | unifiedportal-mem.epfindia.gov.in | **L2** | July 2026 | UAN allotment now via UMANG Face Auth only; e-Nomination mandatory under EPF Scheme 2026; direct UAN allotment discontinued |
| 2 | Member Home — UAN Member Portal | unifiedportal-mem.epfindia.gov.in/memberinterface/ | **L2** | — | Same as #1 (mirrored content) |
| 3 | EPFO Login: PF Passbook, Employer Login & UAN Member Portal | epfomemberportal.com | **L4** | May 2026 | "Composite EPFO Forms" citizen-facing terminology; general portal navigation description |
| 4 | EPFO Member Login – PF Balance, Passbook, UAN & Claim Status | eepfo.com | **L4** | March 2026 | UMANG service coverage notes; general portal description; unofficial-site warning content |
| 5 | EPFO Member Portal: Login, PF Passbook & Online Claim | epfoportal.com | **L4** | May 2026 | EPFO 3.0 summary: auto-settlement ₹5 lakh, 13→3 categories, employer attestation removed, Form 121, 8.25% interest rate, UPI/ATM phased rollout not nationwide as of July 2026 |
| 6 | EPFO Member Login 2026 | egovtschemes.com | **L4** | June 2026 | Bilingual (Hindi/English) portal summary; auto-settlement/claim-tracking description; unofficial-site warnings |
| 7 | EPFO \| EPFO Login, Passbook balance, Member login & Online Claim Status | epfo.app | **L4** | — | KYC update steps; grievance (EPFiGMS) flow steps |
| 8 | EPFO Login Portal – UAN Login, PF Balance & Passbook 2026 | theepfoportal.com | **L4** | May 2026 | Login steps; common rejection causes ("unclear documents," "mismatched signature"); mismatch-correction guidance |
| 9 | PF Withdrawal Rules 2026: EPFO 3.0 Limits & Eligibility Guide | bajajfinserv.in | **L3** | 4 days old at research time | 13→3 category consolidation; 100% withdrawal possibility; frequency limits (education 10x, marriage 5x); 25% minimum balance |
| 10 | EPFO New Rules for 2026 | hdfc.bank.in (blog) | **L3** | July 2026 | 3-category structure; 75%/25% unemployment split (one variant); pension/DLC context |
| 11 | EPF Scheme, 2026: A Complete Guide | zoho.com/in/payroll | **L3** | July 2026 | 12-month uniform service requirement; category detail; frequency-limit reset rule |
| 12 | EPFO 3.0 PF Withdrawal Rules 2026 | startuptalky.com | **L3** | June 2026 | Auto-settlement ₹5 lakh; employer-dependency removal; CBT 238th meeting approval; auto-settlement volume statistics |
| 13 | EPFO 3.0 Withdrawal Rules Explained | jmfinancialservices.in | **L3** | April 2026 | UPI/ATM KYC prerequisites; category detail incl. unemployment 75%/1 month, 100%/2 months variant; face authentication via UMANG |
| 14 | PF Withdrawal Rules 2026: New EPFO Framework | futurexsolutions.com | **L3** | April 2026 | Conflicting claim: employer-side digital KYC approval still required for auto-settlement; EPS 36-month waiting period; 25% retention rule detail |
| 15 | EPF New Withdrawal Rules 2026: 3 Categories Explained | eepfo.com | **L4** | June 2026 | 75%-after-1-month unemployment withdrawal detail (one variant) |
| 16 | EPF Withdrawal Rules 2026: PF Process, Limits & Tax Rules | smcinsurance.com | **L3** | — | 12-month standardization; auto-settlement threshold and timeline; employer-signature removal |
| 17 | EPFO allows 100% EPF part withdrawals... | tribuneindia.com | **L3 (mainstream news)** | — | CBT approval attributed to Labour Minister; Vishwas Scheme; IPPB doorstep DLC tie-up; premature-withdrawal-period change (2 months → 12 months) variant |
| 18 | (AMP mirror of #17) | tribuneindia.com/amp | **L3** | — | Same as #17 |

## Notable cross-source conflicts (see `09_RULE_ENGINE_SPEC.md` for how each is handled in the rule engine)
- **Unemployment/full-settlement waiting period and percentage split:** three different numeric formulations appear across sources #10, #13, #17 — handled as NEEDS VERIFICATION (R-09), WARNING-only, explicitly labeled illustrative in the UI.
- **Employer-side KYC approval requirement:** source #12 states employer attestation is removed for most claims if previously KYC-verified; source #14 states employer digital KYC approval is still required and is now the most common rejection cause. Handled as NEEDS VERIFICATION (R-06), WARNING-only, both framings acknowledged in copy.
- **EPS pension waiting period:** only source #14 gives the specific "36 months, changed from 2 months" figure — single-source, not cross-verified. Handled as NEEDS VERIFICATION (R-10).

## What we did NOT find / could not verify in this pass
- We did not fetch the specific EPF Scheme, 2026 gazette notification or CBT circular text directly (search results returned portal/informational pages, not the primary legal text). Any numeric threshold sourced only from L3/L4 content should be re-confirmed against the primary notification before this prototype's rule set is ever treated as authoritative beyond hackathon-demo purposes.
- We did not find a confirmed existing AI chatbot on the official epfindia.gov.in site itself (unlike the confirmed CPGRAMS "Samadhan Didi" chatbot found during the platform-selection phase for this hackathon) — this is noted as **NEEDS VALIDATION**, not asserted as fact, in `03_EXISTING_UX_ANALYSIS.md`.
