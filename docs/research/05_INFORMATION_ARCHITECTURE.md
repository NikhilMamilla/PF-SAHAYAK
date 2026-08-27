# 05 — Information Architecture

## 5.1 Guiding principle
Primary navigation question on entry: **"What do you need help with?"** — not a copy of EPFO's existing department/service-code navigation. Form numbers (19/10C/31) are never surfaced; the system speaks in goals (Essential Needs, Housing, Special Circumstances, Full Settlement, Transfer, Nomination).

## 5.2 Sitemap

```
/                          Home ("What do you need help with?")
/demo-login                Demo access (persona picker)
/services                  Services overview (cards, Priority A/B from service map)
/dashboard                 Member Dashboard (post demo-login)
/claims                    Claims hub (start a new claim / view existing)
/claims/readiness           PF Sahayak — Claim Readiness intake (AI + rules)
/claims/readiness/result     Readiness result (Ready / Warning / Not Ready)
/claims/readiness/fix         Fix path for a specific blocking issue
/claims/decoder             Rejection Decoder entry (paste/select remark)
/claims/decoder/result       Decoded explanation + fix path
/claims/status              Claim Status / Tracking (mock timeline)
/profile/kyc                KYC / Profile view (mocked, with "simulate fix" actions)
/passbook                   Passbook (representative, read-only)
/transfer                   Transfer (representative card + short flow)
/nomination                 Nomination (representative form, non-functional submit)
/grievance                  Grievance (representative card, explains EPFiGMS + links back to PF Sahayak)
/help                       Help / FAQ
/about                      About this prototype
```

## 5.3 Desktop navigation (header)
`Home · Services · PF Sahayak (highlighted) · Claims · Profile · Help` — with a persistent small badge in the header: **"Prototype · Synthetic Data"**.

`PF Sahayak` is visually distinguished (e.g., a subtle accent color or icon) in the nav because it is the product's core differentiator, not a buried feature.

## 5.4 Mobile navigation
Bottom tab bar (4 items max, per common mobile-government-app convention): `Home · PF Sahayak · Claims · Profile`. `Services`, `Help`, `About` accessible via a hamburger/"More" menu to avoid overcrowding.

## 5.5 Home page structure
1. Hero: "What do you need help with?" + 4–6 large goal-based entry buttons (Claim my PF, Check my claim, Update my KYC, Transfer my PF, Manage nomination, Raise a grievance) + a distinct "I'm not sure" option that routes into the PF Sahayak free-text intake.
2. "Check before you file" callout card promoting Claim Readiness Check specifically (this is the hook).
3. Prototype disclaimer strip.
4. Footer: About, Help/FAQ, source disclaimer, (mock) EPFO office locator link.

## 5.6 Claims hub structure
Two clearly separated entry cards:
- **"Before I file — check my readiness"** → `/claims/readiness`
- **"My claim was rejected — help me understand why"** → `/claims/decoder`
Plus a smaller **"Track an existing claim"** → `/claims/status`.

This two-card split is intentional: it mirrors the two halves of the core user journey (prevention vs. cure) and avoids burying the decoder inside a generic "claims" list.
