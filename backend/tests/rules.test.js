import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { deriveOverallStatus, evaluateClaim } from '../src/rules/evaluateClaim.js'

const dir = dirname(fileURLToPath(import.meta.url))
const members = JSON.parse(readFileSync(join(dir, '../src/data/members.json'), 'utf8'))

function member(id) {
  return structuredClone(members.find((m) => m.member_id === id))
}

const essentialClaim = {
  claim_id: 'clm-test',
  member_id: 'demo-001',
  category: 'essential_needs',
  stated_reason_category: 'medical',
  requested_amount: 150000,
  includes_eps_component: false,
}

function statusOf(rules, id) {
  return rules.find((r) => r.rule_id === id).status
}

test('R-01 FAIL when Aadhaar is not seeded, PASS when seeded', () => {
  const failProfile = member('demo-001')
  failProfile.kyc.aadhaar_seeded = false
  assert.equal(statusOf(evaluateClaim(failProfile, essentialClaim).rules, 'R-01'), 'FAIL')
  assert.equal(statusOf(evaluateClaim(member('demo-001'), essentialClaim).rules, 'R-01'), 'PASS')
})

test('R-02 FAIL when PAN is not linked', () => {
  const profile = member('demo-001')
  profile.kyc.pan_linked = false
  assert.equal(statusOf(evaluateClaim(profile, essentialClaim).rules, 'R-02'), 'FAIL')
})

test('R-03 FAIL if bank unverified, WARNING if IFSC mismatch, PASS otherwise', () => {
  const unverified = member('demo-001')
  unverified.kyc.bank_verified = false
  assert.equal(statusOf(evaluateClaim(unverified, essentialClaim).rules, 'R-03'), 'FAIL')
  const mismatch = member('demo-001')
  mismatch.kyc.bank_ifsc_mismatch = true
  assert.equal(statusOf(evaluateClaim(mismatch, essentialClaim).rules, 'R-03'), 'WARNING')
  assert.equal(statusOf(evaluateClaim(member('demo-001'), essentialClaim).rules, 'R-03'), 'PASS')
})

test('R-04 FAIL below 12 months for partial withdrawal, PASS for full settlement', () => {
  const profile = member('demo-001')
  profile.approx_service_months = 8
  assert.equal(statusOf(evaluateClaim(profile, essentialClaim).rules, 'R-04'), 'FAIL')
  const full = { ...essentialClaim, category: 'full_settlement', stated_reason_category: 'retirement' }
  assert.equal(statusOf(evaluateClaim(profile, full).rules, 'R-04'), 'PASS')
})

test('R-05 FAIL when requested amount exceeds 75% of balance', () => {
  const claim = { ...essentialClaim, requested_amount: 400000 }
  assert.equal(statusOf(evaluateClaim(member('demo-001'), claim).rules, 'R-05'), 'FAIL')
  assert.equal(statusOf(evaluateClaim(member('demo-001'), essentialClaim).rules, 'R-05'), 'PASS')
})

test('R-06 is WARNING-only when employer KYC is not approved — never FAIL', () => {
  const profile = member('demo-001')
  profile.kyc.employer_kyc_approved = false
  const { rules } = evaluateClaim(profile, essentialClaim)
  assert.equal(statusOf(rules, 'R-06'), 'WARNING')
  assert.notEqual(statusOf(rules, 'R-06'), 'FAIL')
})

test('R-07 WARNING on category mismatch, never FAIL purely on category', () => {
  const claim = { ...essentialClaim, stated_reason_category: 'housing' }
  const { rules } = evaluateClaim(member('demo-001'), claim)
  assert.equal(statusOf(rules, 'R-07'), 'WARNING')
  assert.notEqual(statusOf(rules, 'R-07'), 'FAIL')
})

test('R-08 is INFO only — auto-settlement vs manual review', () => {
  const ready = evaluateClaim(member('demo-001'), essentialClaim).rules
  assert.equal(statusOf(ready, 'R-08'), 'INFO')
  assert.match(ready.find((r) => r.rule_id === 'R-08').label, /auto-settlement/i)
  const heavy = { ...essentialClaim, requested_amount: 600000 }
  const { rules } = evaluateClaim(member('demo-001'), heavy)
  assert.equal(statusOf(rules, 'R-08'), 'INFO')
  assert.match(rules.find((r) => r.rule_id === 'R-08').label, /manual review/i)
})

test('R-09 WARNING-only on full settlement with months_since_exit — never FAIL', () => {
  const profile = member('demo-001')
  profile.months_since_exit = 1
  const claim = { ...essentialClaim, category: 'full_settlement', stated_reason_category: 'unemployment' }
  const { rules } = evaluateClaim(profile, claim)
  assert.equal(statusOf(rules, 'R-09'), 'WARNING')
  assert.notEqual(statusOf(rules, 'R-09'), 'FAIL')
})

test('R-10 WARNING-only when EPS component is included — never FAIL', () => {
  const claim = { ...essentialClaim, includes_eps_component: true }
  const { rules } = evaluateClaim(member('demo-001'), claim)
  assert.equal(statusOf(rules, 'R-10'), 'WARNING')
  assert.notEqual(statusOf(rules, 'R-10'), 'FAIL')
})

test('R-11 WARNING when prior_uan_count > 0', () => {
  const profile = member('demo-001')
  profile.prior_uan_count = 2
  assert.equal(statusOf(evaluateClaim(profile, essentialClaim).rules, 'R-11'), 'WARNING')
  assert.equal(statusOf(evaluateClaim(member('demo-001'), essentialClaim).rules, 'R-11'), 'PASS')
})

test('R-12 INFO reminder when nomination is missing, never a blocker', () => {
  const profile = member('demo-001')
  profile.nomination_filed = false
  const { rules, overall_status } = evaluateClaim(profile, essentialClaim)
  assert.equal(statusOf(rules, 'R-12'), 'INFO')
  assert.equal(overall_status, 'READY')
})

test('NEEDS VERIFICATION rules R-06, R-09, R-10 never return FAIL', () => {
  const profile = member('demo-001')
  profile.kyc.employer_kyc_approved = false
  profile.months_since_exit = 3
  const claim = {
    ...essentialClaim,
    category: 'full_settlement',
    stated_reason_category: 'unemployment',
    includes_eps_component: true,
  }
  const { rules } = evaluateClaim(profile, claim)
  for (const id of ['R-06', 'R-09', 'R-10']) {
    assert.notEqual(statusOf(rules, id), 'FAIL')
  }
})

test('Scenario A (demo-001) returns READY', () => {
  const { rules, overall_status } = evaluateClaim(member('demo-001'), { ...essentialClaim, member_id: 'demo-001' })
  assert.equal(overall_status, 'READY')
  assert.equal(deriveOverallStatus(rules), 'READY')
  assert.ok(rules.every((r) => r.status === 'PASS' || r.status === 'INFO'))
})

test('Scenario B (demo-002) returns NOT READY with R-01 FAIL only', () => {
  const { rules, overall_status } = evaluateClaim(member('demo-002'), { ...essentialClaim, member_id: 'demo-002' })
  assert.equal(overall_status, 'NOT READY')
  const fails = rules.filter((r) => r.status === 'FAIL')
  assert.equal(fails.length, 1)
  assert.equal(fails[0].rule_id, 'R-01')
})

test('Scenario C (demo-003) returns NOT READY with 3 FAILs + 1 WARNING', () => {
  const claim = {
    claim_id: 'clm-c',
    member_id: 'demo-003',
    category: 'housing',
    stated_reason_category: 'housing',
    requested_amount: 300000,
    includes_eps_component: false,
  }
  const { rules, overall_status } = evaluateClaim(member('demo-003'), claim)
  assert.equal(overall_status, 'NOT READY')
  const fails = rules.filter((r) => r.status === 'FAIL').map((r) => r.rule_id)
  const warnings = rules.filter((r) => r.status === 'WARNING').map((r) => r.rule_id)
  assert.deepEqual(fails.sort(), ['R-01', 'R-03', 'R-04'])
  assert.ok(warnings.includes('R-11'))
  assert.equal(fails.length, 3)
  assert.equal(warnings.length, 1)
})

test('Scenario D (demo-004) surfaces R-06 WARNING for the rejected-claim persona', () => {
  const claim = {
    claim_id: 'clm-2004',
    member_id: 'demo-004',
    category: 'special_circumstances',
    stated_reason_category: 'unemployment',
    requested_amount: 180000,
    includes_eps_component: false,
  }
  const { rules, overall_status } = evaluateClaim(member('demo-004'), claim)
  assert.equal(statusOf(rules, 'R-06'), 'WARNING')
  assert.equal(overall_status, 'NEEDS ATTENTION')
})

test('display readiness score is communication-only and does not change overall_status', () => {
  const result = evaluateClaim(member('demo-002'), essentialClaim)
  const fails = result.rules.filter((r) => r.status === 'FAIL').length
  const warns = result.rules.filter((r) => r.status === 'WARNING').length
  const score = Math.max(0, Math.min(100, 100 - fails * 16 - warns * 6))
  assert.equal(result.overall_status, deriveOverallStatus(result.rules))
  assert.ok(score < 100)
  assert.equal(statusOf(result.rules, 'R-01'), 'FAIL')
})

test('cloned Aadhaar unlink does not mutate the original persona', () => {
  const original = member('demo-001')
  const clone = structuredClone(original)
  clone.kyc.aadhaar_seeded = false
  assert.equal(original.kyc.aadhaar_seeded, true)
  assert.equal(statusOf(evaluateClaim(clone, essentialClaim).rules, 'R-01'), 'FAIL')
  assert.equal(statusOf(evaluateClaim(original, essentialClaim).rules, 'R-01'), 'PASS')
  assert.equal(evaluateClaim(original, essentialClaim).overall_status, 'READY')
})
