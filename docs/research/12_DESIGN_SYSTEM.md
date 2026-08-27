# 12 — Design System

Goal: communicate **trust, clarity, accessibility, modern government service, professionalism** — explicitly avoiding gaming-style UI, excessive gradients/glassmorphism/animation, or decorative dashboards, per the hackathon's stated principles.

## 12.1 Typography
- One clean, highly legible sans-serif (system font stack or a single Google Font such as Inter) — no display/decorative fonts.
- Scale: H1 28–32px / H2 22–24px / H3 18px / Body 15–16px / Small 13px. Generous line-height (1.5+) for body text — this is a form-heavy, trust-sensitive product, not a marketing site.
- Avoid more than 2 font weights in active use (regular + semibold).

## 12.2 Color
- Primary accent: a single calm blue/teal (government-trust association) used sparingly for primary actions and the "PF Sahayak" nav highlight — not washed across the whole UI.
- Status colors (used consistently everywhere — Readiness Result, Fix Path, KYC rows, Claim Status):
  - **PASS / Verified / Ready** → green
  - **WARNING / Needs Attention** → amber
  - **FAIL / Not Ready / Rejected** → red
  - **INFO** → neutral blue-gray, visually lower weight than the three above
- Backgrounds: white/very light neutral gray; avoid dark, "techy" themes — this should read as an official service, not a startup dashboard.

## 12.3 Spacing & layout
- 8px base spacing unit. Generous whitespace around form fields and status cards — reduces the "dense bureaucratic form" feeling that is itself one of the pain points being fixed.
- Max content width ~720–840px for reading-heavy screens (Result, Decoder, About); full-width cards only for the Services/Dashboard grid layouts.

## 12.4 Components
- **Cards:** subtle 1px border + very light shadow, rounded corners (8–10px) — no heavy elevation/glassmorphism.
- **Buttons:** solid primary (accent color) for the single main action per screen; outline/secondary for alternate actions; never more than one solid primary button visible at a time per screen.
- **Inputs:** shadcn/ui default form components, generous touch targets (44px min height) for mobile.
- **Status indicators:** a consistent pill/badge component (`<StatusBadge status="pass|warning|fail|info" />`) reused across every screen listed in §12.2 — this consistency is itself part of the "reduced cognitive load" pitch.
- **Progress tracker:** a simple horizontal stepper (Submitted → Checked → Fixed → Ready) — plain, no heavy animation.
- **AI cards:** the AI-generated explanation is visually distinguished with a small, subtle icon/label ("AI-generated explanation, based on your answers") so citizens understand what's generated vs. what's a fixed system fact — an honesty/trust affordance, not decoration.
- **Empty states:** simple centered icon + one sentence + one action (e.g., Dashboard with no claims yet: "No claims yet — check your readiness before you file").
- **Error states:** never a raw error message; always a plain-language sentence + a retry or fallback action (per the AI fallback behavior in `08_AI_ARCHITECTURE.md` §8.6).
- **Success states:** a single clear confirmation (checkmark + one sentence), not a celebratory animation sequence.

## 12.5 Responsive behavior
- Mobile-first breakpoints via Tailwind defaults; bottom tab bar on mobile per `05_INFORMATION_ARCHITECTURE.md` §5.4; all forms single-column on mobile.

## 12.6 Accessibility principles
- Color is never the sole status signal — every status badge also carries a text label and (where feasible) an icon (check/warning/x).
- All interactive elements keyboard-navigable; visible focus states (shadcn/ui defaults are adequate, do not strip them).
- Sufficient contrast ratios (WCAG AA) for all status colors against their backgrounds.
- Hindi text rendering tested at the same sizes as English (no truncation/overflow assumptions).

## 12.7 Explicit avoid-list (per hackathon principles)
No excessive gradients, no glassmorphism, no gaming-style UI, no unnecessary decorative elements, no dashboard-for-the-sake-of-dashboard widgets, no animation beyond simple state transitions (fade/slide, <300ms).
