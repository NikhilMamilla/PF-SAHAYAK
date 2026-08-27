# PF Sahayak database (standalone)

Phase 2: **zero runtime connection** to frontend or backend. This folder exists so a shortlisted follow-up can point `backend/src/store.js` at Postgres in 1–2 days without redesigning tables.

Schema mirrors `docs/research/10_MOCK_DATA_SPEC.md`. Rule evaluation stays in application code (`shared/evaluateClaim.js`), not SQL.

## Spin up (Docker)

```bash
docker run --name pf-sahayak-pg -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=pf_sahayak -p 5432:5432 -d postgres:16

# wait a few seconds, then:
docker exec -i pf-sahayak-pg psql -U postgres -d pf_sahayak < schema.sql
docker exec -i pf-sahayak-pg psql -U postgres -d pf_sahayak < seed.sql
```

Local `psql` instead of Docker:

```bash
createdb pf_sahayak
psql -d pf_sahayak -f schema.sql
psql -d pf_sahayak -f seed.sql
```

## Verify the 4 scenarios (no app required)

```sql
SELECT m.member_id, m.display_name, k.aadhaar_seeded, k.bank_verified, m.approx_service_months, m.prior_uan_count
FROM members m JOIN member_kyc k ON k.member_id = m.member_id
ORDER BY m.member_id;

SELECT claim_id, member_id, status, remark_id FROM claims;

SELECT COUNT(*) AS remarks FROM remarks;  -- 8
SELECT COUNT(*) AS rules FROM rules;      -- 12
```

Expected: demo-001 all KYC true / 34 months; demo-002 aadhaar false; demo-003 aadhaar+bank false, 8 months, prior_uan_count 1; demo-004 employer_kyc_approved false and claim `clm-2004` Rejected / RMK-04.
