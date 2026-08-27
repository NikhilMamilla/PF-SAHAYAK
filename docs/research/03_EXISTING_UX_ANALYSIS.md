# 03 — Existing UX Analysis & Competitor Landscape

## 3.1 Pain-point inventory

Format: CURRENT EXPERIENCE → PROBLEM → CITIZEN IMPACT → PF SAHAYAK REDESIGN → WHY AI / WHY NOT AI. Each tagged **OBSERVED** (directly seen in source material), **INFERRED** (reasonably concluded from multiple sources but not a single explicit statement), or **NEEDS VALIDATION** (plausible, not confirmed — excluded from hard product claims, kept only as a "should validate later" note).

### P1 — Multiple portals, no single front door
- **Current:** Member portal, main EPFO site, EPFiGMS grievance site, and UMANG all exist for different sub-tasks; new-UAN allotment now only via UMANG face-auth, not the web portal.
- **Problem:** Citizens land on the wrong site first and don't know it. [OBSERVED — multiple independent explainer sites exist purely to say "which login page to use."]
- **Citizen impact:** Wasted time, confusion, sometimes falling for lookalike unofficial sites (one source explicitly warns "epfoportall.net, epfoo.net are UNOFFICIAL — don't share UAN/Aadhaar there").
- **PF Sahayak redesign:** A single citizen-first entry point ("What do you need help with?") that internally routes to the right representative page — no portal-hopping. See `05_INFORMATION_ARCHITECTURE.md`.
- **Why AI / why not:** Not an AI problem — this is pure information architecture. AI is not needed here; a well-designed nav does the job.

### P2 — Form-number-first thinking (Form 19/10C/31, now "Composite Claim Form")
- **Current:** Withdrawal historically organized around form numbers, not citizen goals; 2026 scheme reorganizes around 3 purpose categories instead. [OBSERVED, see `02_EPFO_RESEARCH.md` §2.2.]
- **Problem:** Citizens don't think in form numbers; they think in "I lost my job" / "I'm buying a house."
- **Citizen impact:** Picking the wrong claim type is a documented rejection cause.
- **PF Sahayak redesign:** "Claim my PF" flow starts from a goal statement, maps internally to Essential Needs / Housing / Special Circumstances / Full Settlement / Transfer, and never shows a form number to the citizen.
- **Why AI:** Mapping free-text goals ("I left my job in March") to the correct internal category is a natural-language classification task — genuinely suited to an LLM, backed by a deterministic category table.

### P3 — Rejection remarks are terse and unexplained
- **Current:** Claim status shows short remarks (e.g., "KYC not verified," "signature mismatch") with no further explanation on the portal itself. [OBSERVED across multiple independent troubleshooting-guide sites, all of which exist specifically to translate these remarks — i.e., the *demand* for this exact translation is independently evidenced by the number of sites doing it manually.]
- **Citizen impact:** Members Google the remark, ask HR, or visit a regional office; each cycle costs another claim window.
- **PF Sahayak redesign:** Rejection Remark Translator (paste/select a remark → plain-language meaning + fix path).
- **Why AI:** Free-text remarks vary in wording; an LLM grounded in a fixed remark-meaning table (not inventing meanings) generalizes better than a static lookup for phrasing variants, while the table itself stays authoritative.

### P4 — KYC/Aadhaar-seeding failures are now the dominant rejection cause, but invisible to the member until after filing
- **Current:** Auto-settlement (now up to ₹5 lakh) depends on Aadhaar-seeding, PAN-linking, and verified bank details being correct *before* filing; one 2026 source explicitly states incomplete KYC approval is now the single most common rejection cause. [OBSERVED, cross-source consistent — see §2.3.]
- **Citizen impact:** A citizen can do everything else right and still be rejected purely on a backend KYC state they can't see clearly beforehand.
- **PF Sahayak redesign:** Claim Readiness Check surfaces KYC state as the *first* thing checked, before the citizen invests time filling out claim details.
- **Why AI:** The KYC check itself is deterministic (pass/fail per field) — AI's job is explaining *why* a given KYC state blocks *this specific* claim category, in plain language.

### P5 — Ambiguity/conflict in publicly available rule explanations (see §2.2)
- **Current:** Independent sources disagree on exact numeric thresholds (unemployment waiting periods, EPS waiting period, whether employer KYC approval is still required).
- **Citizen impact:** Even citizens who research their situation carefully get inconsistent answers.
- **PF Sahayak redesign:** Where our own source research found conflicts, the prototype explicitly says so in copy (e.g., "this depends on your specific case — always confirm your exact eligibility on the official EPFO portal") rather than asserting a false precision.
- **Why AI:** N/A — this is an honesty/scoping decision, not an AI feature.

### P6 — No personalization on the current portal
- **Current:** Status pages and FAQs are generic, not tailored to the member's actual claim type/history. [INFERRED — no source claims the portal personalizes explanations; this is an absence, not a directly observed complaint.]
- **PF Sahayak redesign:** Explanations reference the member's specific category, claim amount, and blocking issue.
- **Why AI:** Personalized natural-language generation is squarely an LLM strength once given structured facts.

### P7 — Mobile/language accessibility
- **NEEDS VALIDATION:** We did not find direct evidence of specific mobile-usability defects on the current portal (no rendering/screenshots reviewed). We *did* find that EPFO actively promotes Hindi alongside English in citizen communication (see one bilingual Hindi/English source), which supports language support as a real, demonstrable want rather than a purely inferred one.
- **PF Sahayak redesign:** Responsive-first UI; English/Hindi toggle for the AI-generated explanation text (see `08_AI_ARCHITECTURE.md`).

## 3.2 Existing solution / competitor analysis

| Name / type | What it does | Match type | Strength | Weakness | What PF Sahayak does differently |
|---|---|---|---|---|---|
| Finance-content "reason your claim was rejected" articles (Bajaj Finserv, Tata AIA, Pension Bazaar, CitizenNest, Ujjivan SFB, etc.) | Static blog lists of common rejection reasons and generic fixes | **Partial match** (informational only) | Reasonably accurate, widely available | Not interactive, not personalized to the citizen's actual situation, no pre-submission check | PF Sahayak reasons over *your* specific inputs/remark, not a generic list |
| Unofficial "EPFO portal" mirror/explainer sites (epfoportal.com, eepfo.com, parivahansewa-style SEO sites) | Login instructions, FAQ, sometimes claim-status walkthroughs | **Adjacent** | High SEO visibility, up-to-date-ish | Not affiliated with government, security-risk-adjacent (some sites explicitly warn against lookalikes), no genuine AI reasoning | PF Sahayak is explicitly and visibly a labeled prototype, doesn't ask for real credentials, and adds genuine AI-personalized reasoning |
| UMANG / EPFiGMS grievance flow | Lets members register a grievance about a stuck/rejected claim after the fact | **Adjacent** | Official, integrated with real backend | Reactive only (after failure), not preventive, not AI-personalized | PF Sahayak is preventive (before filing) as well as explanatory (after rejection) |
| General EPFO chat/help widgets on epfindia.gov.in (if present) | Basic FAQ-style help | **Partial match at best; not confirmed in our research** — **NEEDS VALIDATION** whether an AI chatbot currently exists on the official EPFO site | — | — | No confirmed exact-match "AI claim readiness + rejection decoder" tool was found in this research; we do not claim uniqueness beyond what we verified — see honesty note below |

**Honesty note (per instructions not to overclaim "no existing solution"):** We found *informational* content and *adjacent* tools addressing this space, but did not find an existing **interactive, personalized, pre-submission eligibility check + rejection-remark decoder** for EPFO specifically. This is stated as an evidenced gap, not an absolute claim that nothing like it exists anywhere.
