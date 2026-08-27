-- Seed the 4 demo scenarios from 10_MOCK_DATA_SPEC.md.
-- After this file, frontend mocks and this database must produce identical demo behavior.

INSERT INTO members (member_id, display_name, masked_uan, approx_service_months, total_balance, prior_uan_count, nomination_filed, months_since_exit, employment_status) VALUES
('demo-001', 'Nikhil Mamilla', 'XXXX XXXX 2849', 34, 412000, 0, TRUE, NULL, 'employed'),
('demo-002', 'Yagna Sri Hasa', 'XXXX XXXX 5512', 34, 412000, 0, TRUE, NULL, 'employed'),
('demo-003', 'Sreemouna Gopireddy', 'XXXX XXXX 7730', 8, 412000, 1, TRUE, NULL, 'employed'),
('demo-004', 'Dhanush', 'XXXX XXXX 9104', 48, 380000, 0, TRUE, 2, 'recently_exited');

INSERT INTO member_kyc (member_id, aadhaar_seeded, pan_linked, bank_verified, bank_ifsc_mismatch, employer_kyc_approved) VALUES
('demo-001', TRUE, TRUE, TRUE, FALSE, TRUE),
('demo-002', FALSE, TRUE, TRUE, FALSE, TRUE),
('demo-003', FALSE, TRUE, FALSE, FALSE, TRUE),
('demo-004', TRUE, TRUE, TRUE, FALSE, FALSE);

INSERT INTO remarks (remark_id, raw_text, plain_meaning, fix_steps) VALUES
('RMK-01', 'KYC not verified', 'Your Aadhaar, PAN, or bank details aren''t fully confirmed in EPFO''s records yet.', '["Go to Profile/KYC","Check which field shows Not Verified","Update it and simulate verification"]'),
('RMK-02', 'Aadhaar not seeded with UAN', 'Your Aadhaar isn''t linked to your UAN, which most online claims require.', '["Go to Profile/KYC","Click Update Aadhaar","Simulate verification"]'),
('RMK-03', 'Bank account/IFSC mismatch', 'The bank details EPFO has on file don''t match or can''t be verified.', '["Go to Profile/KYC","Re-enter bank account number and IFSC","Simulate verification"]'),
('RMK-04', 'Employer approval pending', 'Your previous/current employer hasn''t digitally confirmed your KYC or exit date yet.', '["Open Profile/KYC","Review the employer-KYC row","Simulate employer confirmation"]'),
('RMK-05', 'Claim type not eligible for current service period', 'The withdrawal category you chose needs a minimum service period you haven''t completed yet.', '["Check the 12-month service example rule","Choose Special Circumstances if it fits","Recheck readiness"]'),
('RMK-06', 'Requested amount exceeds permissible limit', 'You asked to withdraw more than the 75% cap that keeps 25% in your account.', '["Reduce the requested amount","Or wait until you are eligible for full settlement","Recheck readiness"]'),
('RMK-07', 'Signature/document mismatch', 'A document you submitted doesn''t match EPFO''s records.', '["Open Claim Status","Re-submit a clear matching copy","This is a simulated document step"]'),
('RMK-08', 'Multiple UAN — transfer pending', 'You have PF balances under more than one UAN that haven''t been merged.', '["Open Transfer","Start the One Employee One EPF Account flow","Simulate transfer"]');

INSERT INTO claims (claim_id, member_id, category, stated_reason_category, requested_amount, includes_eps_component, status, remark_id) VALUES
('clm-2004', 'demo-004', 'special_circumstances', 'unemployment', 180000, FALSE, 'Rejected', 'RMK-04');

INSERT INTO rules (rule_id, description, source, confidence_status, applicable_category) VALUES
('R-01', 'UAN must be Aadhaar-seeded for auto-settlement / most online claims.', 'SOURCE_INDEX #7–#9', 'VERIFIED', 'all'),
('R-02', 'PAN must be linked and verified.', 'Same cluster as R-01', 'VERIFIED', 'all'),
('R-03', 'A verified bank account with correct IFSC must be linked.', '02_EPFO_RESEARCH.md §2.3', 'VERIFIED', 'all'),
('R-04', 'Partial withdrawals require 12 months of service (secondary 2026 explainers).', 'SOURCE_INDEX #10–#15', 'PARTIALLY VERIFIED', 'partial'),
('R-05', 'At least 25% of eligible balance must remain after a partial withdrawal.', 'Same cluster as R-04', 'PARTIALLY VERIFIED', 'partial'),
('R-06', 'Conflicting sources on whether employer digital KYC is still required.', 'SOURCE_INDEX #10 vs #16', 'NEEDS VERIFICATION', 'all'),
('R-07', 'Stated reason must map to a 2026 category (routing, not eligibility).', '05_INFORMATION_ARCHITECTURE.md', 'VERIFIED', 'all'),
('R-08', 'Claims up to ₹5 lakh with complete KYC may auto-settle.', 'SOURCE_INDEX #10–#13', 'PARTIALLY VERIFIED', 'all'),
('R-09', 'Sources conflict on unemployment waiting period for full settlement.', 'SOURCE_INDEX #12, #14, #17', 'NEEDS VERIFICATION', 'full_settlement'),
('R-10', 'One source states EPS withdrawal now requires 36 months post-exit.', 'SOURCE_INDEX #14', 'NEEDS VERIFICATION', 'eps'),
('R-11', 'Unmerged prior UANs commonly complicate claims.', 'One Employee One EPF Account', 'VERIFIED', 'all'),
('R-12', 'E-Nomination is mandatory under the EPF Scheme, 2026 — reminder only.', 'Official member portal banner', 'VERIFIED', 'all');
