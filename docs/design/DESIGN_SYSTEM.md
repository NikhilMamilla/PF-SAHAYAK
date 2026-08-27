# PF Sahayak design system

Exact tokens for the Phase 2 prototype. Principles (trust, clarity, accessibility, modern government service — no glassmorphism, no gaming UI, no excess motion) come from `docs/research/12_DESIGN_SYSTEM.md`. This file turns those principles into implementable values.

## Color palette

| Token | Hex | Use |
|---|---|---|
| `primary-900` | `#0F2A5C` | Header/nav background, high-emphasis text on light |
| `primary-700` | `#1E40AF` | Primary buttons, links, active nav state |
| `primary-500` | `#2563EB` | Hover states, focus rings, PF Sahayak nav highlight |
| `primary-100` | `#DBE4FF` | Selected/active card backgrounds, subtle highlight fills |
| `primary-50` | `#EEF3FF` | Home hero band only |
| `accent-teal` | `#0D9488` | Secondary accent — **"Check before you file" callout only** |
| `teal-100` | `#CCFBF1` | Callout background |
| `success-600` | `#16A34A` | PASS / Verified / Ready / Settled |
| `success-100` | `#DCFCE7` | Success badge background |
| `warning-600` | `#D97706` | WARNING / Needs Attention |
| `warning-100` | `#FEF3C7` | Warning badge background |
| `error-600` | `#DC2626` | FAIL / Not Ready / Rejected |
| `error-100` | `#FEE2E2` | Error badge background |
| `info-600` | `#64748B` | INFO badges (lower saturation on purpose) |
| `neutral-950` | `#0F172A` | Primary text |
| `neutral-600` | `#475569` | Secondary/help text |
| `neutral-200` | `#E2E8F0` | Borders, dividers |
| `neutral-50` | `#F8FAFC` | Page background |
| `white` | `#FFFFFF` | Card backgrounds |

PASS / WARNING / FAIL hues are never reassigned.

## Typography — 6 fonts, each with one job

Loaded via `@fontsource` (self-hosted). No Google Fonts CDN. No 7th font.

| Font | Role |
|---|---|
| **Manrope** 600/700/800 | Headings, page titles, status badge labels |
| **Inter** 400/500/600 | Body, form labels, buttons, nav |
| **IBM Plex Sans** 400/500 | AI-generated explanation text only |
| **JetBrains Mono** 400/500 | Claim IDs, masked UAN, remark codes, rule IDs |
| **Noto Sans Devanagari** 400/600 | All Hindi rendering |
| **Work Sans** 700 | Home hero headline only |

## Layout

- 12-column responsive grid
- Content screens: `max-w-5xl` (~1024px)
- Full-bleed: Home hero, header, footer only
- Stack to one column below 768px
- Header: 64px, `primary-900`, white type
- Disclaimer strip: 32–36px, `warning-100`, directly under header
- Mobile tab bar: 56px, Home / PF Sahayak / Claims / Profile
