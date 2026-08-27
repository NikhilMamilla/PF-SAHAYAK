# 10 — Mock Data Specification

All data below is 100% synthetic. No real names, UANs, Aadhaar numbers, or bank details are used anywhere — placeholder patterns only (e.g., `XXXX XXXX 2849`-style masked UAN).

## 10.1 Member Profile schema
```json
{
  "member_id": "demo-001",
  "display_name": "Rahul Sharma",
  "masked_uan": "XXXX XXXX 2849",
  "kyc": {
    "aadhaar_seeded": true,
    "pan_linked": true,
    "bank_verified": true,
    "bank_ifsc_mismatch": false,
    "employer_kyc_approved": true
  },
  "approx_service_months": 34,
  "total_balance": 412000,
  "prior_uan_count": 0,
  "nomination_filed": true,
  "months_since_exit": null,
  "employment_status": "employed"
}
```
This schema is the single source of truth referenced by `08_AI_ARCHITECTURE.md` (extraction output shape), `09_RULE_ENGINE_SPEC.md` (rule inputs), and the API request/response bodies in `14_API_SPECIFICATION.md`.

## 10.2 Claim Request schema
```json
{
  "claim_id": "clm-1001",
  "member_id": "demo-001",
  "category": "essential_needs | housing | special_circumstances | full_settlement",
  "stated_reason_category": "medical | education | marriage | housing | unemployment | retirement | unclear",
  "requested_amount": 150000,
  "includes_eps_component": false
}
```

## 10.3 Rejection Remark table (fixed, authoritative — used by the Decoder)
| remark_id | Raw remark text (as it might appear on a real portal) | Plain-language meaning | Fix steps (short) |
|---|---|---|---|
| RMK-01 | "KYC not verified" | Your Aadhaar, PAN, or bank details aren't fully confirmed in EPFO's records yet. | Go to Profile/KYC, check which field shows "Not Verified," and update it. |
| RMK-02 | "Aadhaar not seeded with UAN" | Your Aadhaar isn't linked to your UAN, which most online claims require. | Link Aadhaar to your UAN in Profile/KYC. |
| RMK-03 | "Bank account/IFSC mismatch" | The bank details EPFO has on file don't match or can't be verified. | Re-enter your bank account number and IFSC carefully in Profile/KYC. |
| RMK-04 | "Employer approval pending" | Your previous/current employer hasn't digitally confirmed your KYC or exit date yet. | Contact your employer's HR/payroll team to approve your KYC on their portal. |
| RMK-05 | "Claim type not eligible for current service period" | The withdrawal category you chose needs a minimum service period you haven't completed yet. | Check the 12-month service rule under Essential Needs / Housing categories, or choose Special Circumstances if applicable. |
| RMK-06 | "Requested amount exceeds permissible limit" | You asked to withdraw more than the 75% cap that keeps 25% in your account. | Reduce your requested amount, or wait until you're eligible for full settlement. |
| RMK-07 | "Signature/document mismatch" | A document you submitted doesn't match EPFO's records (usually relevant for manually-reviewed, not auto-settled, claims). | Re-submit a clear, matching copy of the document requested in your claim status page. |
| RMK-08 | "Multiple UAN — transfer pending" | You have PF balances under more than one UAN that haven't been merged. | Complete the Transfer flow to merge your prior UAN into your current one. |

## 10.4 Sample citizen scenarios

### Scenario A — Clean / ready member
`member_id: demo-001` (schema above) — all KYC true, 34 months' service, no prior UAN, nomination filed. Filing an Essential Needs claim for ₹150,000 → **READY** (all rules PASS; INFO badge: eligible for fast-track auto-settlement).

### Scenario B — One important issue
`member_id: demo-002`, `display_name: "Priya Nair"` — `aadhaar_seeded: false`, everything else same as Scenario A. Filing the same claim → **NOT READY** (R-01 FAIL); one clear, single fix path shown.

### Scenario C — Multiple issues
`member_id: demo-003`, `display_name: "Arjun Verma"` — `aadhaar_seeded: false`, `bank_verified: false`, `approx_service_months: 8`, `prior_uan_count: 1`. Filing a Housing claim for ₹300,000 → **NOT READY** (R-01 FAIL, R-03 FAIL, R-04 FAIL) + WARNING (R-11) — demonstrates the multi-issue, prioritized fix-list UI.

### Scenario D — Rejected claim (for Decoder demo)
`member_id: demo-004`, `display_name: "Sunita Reddy"` — has an existing mock claim `clm-2004` with `status: "Rejected"` and `remark_id: "RMK-04"` (employer approval pending) pre-attached, so the Decoder demo can start directly from Claim Status → "Understand why" with zero typing required, or the judge can paste free text themselves.

## 10.5 Claim Status timeline states (representative, not claimed to mirror the real portal exactly)
`Submitted → Under Examination → Action Initiated → Settled` (success path) or `Submitted → Under Examination → Rejected` (failure path, with `remark_id` attached), inspired by the general structure of publicly described government grievance/claim tracking flows — labeled in the UI as illustrative.

## 10.6 Data storage
All of the above lives in a single `mockData.ts`/`mockData.json` file (or a small set of them) inside the backend, loaded at server start — no database needed for the MVP (see `13_TECHNICAL_ARCHITECTURE.md`).
