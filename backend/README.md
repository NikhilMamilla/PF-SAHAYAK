# PF Sahayak backend (standalone)

This API is **fully real** and **not called by the frontend** in Phase 2. The frontend runs against local mocks. Reviewers verify this layer with curl or `npm test` here — no frontend or database required.

Data source this phase: `src/data/*.json` (same shape as `frontend/src/data/` and `database/seed.sql`).

## Run

```bash
cd backend
npm install
cp .env.example .env   # optional OPENAI_API_KEY — empty = template/keyword fallback
npm run dev            # http://localhost:3001
npm test
```

OpenAI is used on `/api/intake`, `/api/check-eligibility`, and `/api/decode-remark` when `OPENAI_API_KEY` is set. If the key is missing or the call fails, those endpoints still return a valid fallback body (`fallback: true` / `ai_generated: false`).

## Curl (the 5 endpoints in 14_API_SPECIFICATION.md)

```bash
# 1. Demo personas
curl http://localhost:3001/api/sample-scenarios

# 2. Intake extraction
curl -s http://localhost:3001/api/intake -H "Content-Type: application/json" -d "{\"member_id\":\"demo-001\",\"free_text\":\"I left my job recently and want to claim my PF\"}"

# 3. Eligibility (rule engine + explanation)
curl -s http://localhost:3001/api/check-eligibility -H "Content-Type: application/json" -d "{\"member_id\":\"demo-001\",\"claim\":{\"category\":\"essential_needs\",\"stated_reason_category\":\"medical\",\"requested_amount\":150000,\"includes_eps_component\":false}}"

# 4. Decode a rejection remark
curl -s http://localhost:3001/api/decode-remark -H "Content-Type: application/json" -d "{\"member_id\":\"demo-004\",\"remark_text\":\"Employer approval pending\"}"

# 5. Submit (re-runs rules; will Reject demo-002)
curl -s http://localhost:3001/api/submit-claim -H "Content-Type: application/json" -d "{\"member_id\":\"demo-001\",\"claim\":{\"category\":\"essential_needs\",\"stated_reason_category\":\"medical\",\"requested_amount\":150000,\"includes_eps_component\":false}}"
```

## Future wiring

Swap `src/store.js` to read Postgres (`database/`) instead of JSON. Routes, rules, and AI stay untouched.
