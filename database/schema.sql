-- PF Sahayak schema — mirrors 10_MOCK_DATA_SPEC.md exactly.
-- Rule evaluation is NOT in SQL; this is a data store only.
-- Phase 2: nothing in frontend/ or backend/ connects to this.

CREATE TABLE members (
  member_id TEXT PRIMARY KEY,
  display_name TEXT NOT NULL,
  masked_uan TEXT NOT NULL,
  approx_service_months INTEGER NOT NULL,
  total_balance INTEGER NOT NULL,
  prior_uan_count INTEGER NOT NULL DEFAULT 0,
  nomination_filed BOOLEAN NOT NULL DEFAULT FALSE,
  months_since_exit INTEGER,
  employment_status TEXT NOT NULL
);

CREATE TABLE member_kyc (
  member_id TEXT PRIMARY KEY REFERENCES members(member_id),
  aadhaar_seeded BOOLEAN NOT NULL,
  pan_linked BOOLEAN NOT NULL,
  bank_verified BOOLEAN NOT NULL,
  bank_ifsc_mismatch BOOLEAN NOT NULL DEFAULT FALSE,
  employer_kyc_approved BOOLEAN NOT NULL
);

CREATE TABLE remarks (
  remark_id TEXT PRIMARY KEY,
  raw_text TEXT NOT NULL,
  plain_meaning TEXT NOT NULL,
  fix_steps JSONB NOT NULL
);

CREATE TABLE claims (
  claim_id TEXT PRIMARY KEY,
  member_id TEXT NOT NULL REFERENCES members(member_id),
  category TEXT NOT NULL,
  stated_reason_category TEXT NOT NULL,
  requested_amount INTEGER NOT NULL,
  includes_eps_component BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL,
  remark_id TEXT REFERENCES remarks(remark_id)
);

CREATE TABLE rules (
  rule_id TEXT PRIMARY KEY,
  description TEXT NOT NULL,
  source TEXT NOT NULL,
  confidence_status TEXT NOT NULL,
  applicable_category TEXT NOT NULL
);
