# 01 — Hackathon Requirements

## POC requirements
- Must select one of the 10 listed official Indian public-service platforms → **EPFO**.
- Must be a working, browser-accessible proof of concept with a publicly accessible URL.
- Must allow judges to enter and use the prototype immediately — no waiting on approvals, OTP, or credentials.
- Must demonstrate a complete user journey, not a collection of disconnected screens.
- Must clearly and visibly distinguish prototype/mock data from real government data.

## Mock backend requirement
All EPFO backend behavior (claims, KYC status, passbook, claim status, rejection remarks) is simulated by a small Express API reading from local JSON. No real EPFO, UIDAI/Aadhaar, bank, or payment system is contacted at any point.

## Mock data requirement
See `10_MOCK_DATA_SPEC.md` for the full schema. At minimum: 3–4 demo member profiles covering a clean-pass case, a single-issue case, a multi-issue case, and a rejected-claim case for the decoder demo.

## Demo credentials
No real credentials. A "Continue as Demo Member" button on the login screen with 2–3 selectable demo personas (see `19` in the roadmap / `11_SCREEN_SPECIFICATIONS.md` → Demo Login screen). No password, no OTP, no real UAN.

## Browser accessibility
Single responsive web app (not a native app), deployed to Vercel, working in any modern desktop or mobile browser.

## UX evaluation emphasis
Judging rewards **reduced cognitive load and faster task completion** over technical complexity. Every screen should answer "what does the citizen need to do next," not showcase UI flourish. See `12_DESIGN_SYSTEM.md`.

## Security / privacy constraints
- No real personal data of any kind is ever requested, stored, or displayed.
- No OpenAI API key is ever exposed to the browser — all AI calls happen server-side (Express → OpenAI).
- A persistent, visible "Prototype — Synthetic Data Only" banner/disclaimer appears on every screen that shows claim, KYC, or personal-seeming data.

## Judging assumptions
- Judges will spend 2–3 minutes per project live; the demo must be self-explanatory without narration if needed, but is designed to be narrated per `15_DEMO_FLOW.md`.
- Judges may ask "does this already exist?" — be ready with the competitor analysis in `03_EXISTING_UX_ANALYSIS.md` and the differentiation argument.
- Judges will likely test the AI reasoning path themselves (free-text intake, free-text rejection remark) — both must work robustly on off-script input, not just the scripted demo path.
