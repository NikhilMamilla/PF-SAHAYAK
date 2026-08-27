/**
 * Pure, synchronous eligibility evaluation. No I/O, no AI.
 * Identical copy used by frontend (via Vite alias) and backend (via relative import).
 * Spec: docs/research/09_RULE_ENGINE_SPEC.md
 */
import { RULES } from './rules.js'

const REASON_TO_CATEGORY = {
  medical: 'essential_needs',
  education: 'essential_needs',
  marriage: 'essential_needs',
  housing: 'housing',
  unemployment: 'special_circumstances',
  retirement: 'full_settlement',
  unclear: null,
}

function ruleMeta(id) {
  return RULES.find((r) => r.rule_id === id)
}

function result(id, status, labelOverride) {
  const meta = ruleMeta(id) || {}
  return {
    rule_id: id,
    status,
    label: labelOverride || meta.label || id,
    source_confidence: meta.source_confidence || 'VERIFIED',
    confidence_status: meta.confidence_status || String(meta.source_confidence || 'VERIFIED').replaceAll(' ', '_'),
  }
}

function isPartial(category) {
  return category !== 'full_settlement'
}

export function evaluateClaim(memberProfile, claimRequest) {
  const kyc = memberProfile.kyc
  const category = claimRequest.category
  const amount = Number(claimRequest.requested_amount) || 0
  const rules = []

  rules.push(result('R-01', kyc.aadhaar_seeded ? 'PASS' : 'FAIL'))
  rules.push(result('R-02', kyc.pan_linked ? 'PASS' : 'FAIL'))

  if (!kyc.bank_verified) {
    rules.push(result('R-03', 'FAIL'))
  } else if (kyc.bank_ifsc_mismatch) {
    rules.push(result('R-03', 'WARNING'))
  } else {
    rules.push(result('R-03', 'PASS'))
  }

  if (isPartial(category) && memberProfile.approx_service_months < 12) {
    rules.push(result('R-04', 'FAIL'))
  } else {
    rules.push(result('R-04', 'PASS'))
  }

  if (isPartial(category) && amount > 0.75 * memberProfile.total_balance) {
    rules.push(result('R-05', 'FAIL'))
  } else {
    rules.push(result('R-05', 'PASS'))
  }

  rules.push(result('R-06', kyc.employer_kyc_approved === true ? 'PASS' : 'WARNING'))

  const mapped = REASON_TO_CATEGORY[claimRequest.stated_reason_category]
  if (
    mapped &&
    mapped !== category &&
    !(claimRequest.stated_reason_category === 'unemployment' && category === 'full_settlement')
  ) {
    rules.push(result('R-07', 'WARNING'))
  } else {
    rules.push(result('R-07', 'PASS'))
  }

  const kycClear = kyc.aadhaar_seeded && kyc.pan_linked && kyc.bank_verified && !kyc.bank_ifsc_mismatch
  if (amount <= 500000 && kycClear) {
    rules.push(result('R-08', 'INFO', 'Eligible for fast-track auto-settlement'))
  } else {
    rules.push(result('R-08', 'INFO', 'May require manual review'))
  }

  if (category === 'full_settlement' && memberProfile.months_since_exit != null) {
    rules.push(result('R-09', 'WARNING'))
  } else {
    rules.push(result('R-09', 'PASS'))
  }

  if (claimRequest.includes_eps_component) {
    rules.push(result('R-10', 'WARNING'))
  } else {
    rules.push(result('R-10', 'PASS'))
  }

  rules.push(result('R-11', memberProfile.prior_uan_count > 0 ? 'WARNING' : 'PASS'))
  rules.push(
    result(
      'R-12',
      memberProfile.nomination_filed ? 'PASS' : 'INFO',
      memberProfile.nomination_filed ? 'E-Nomination filed' : 'E-Nomination reminder (does not block a claim)',
    ),
  )

  return { rules, overall_status: deriveOverallStatus(rules) }
}

export function deriveOverallStatus(rules) {
  if (rules.some((r) => r.status === 'FAIL')) return 'NOT READY'
  if (rules.some((r) => r.status === 'WARNING')) return 'NEEDS ATTENTION'
  return 'READY'
}

export function applyFix(member, claim, ruleId) {
  const nextMember = structuredClone(member)
  const nextClaim = structuredClone(claim)
  switch (ruleId) {
    case 'R-01':
      nextMember.kyc.aadhaar_seeded = true
      break
    case 'R-02':
      nextMember.kyc.pan_linked = true
      break
    case 'R-03':
      nextMember.kyc.bank_verified = true
      nextMember.kyc.bank_ifsc_mismatch = false
      break
    case 'R-04':
      nextMember.approx_service_months = Math.max(nextMember.approx_service_months, 12)
      break
    case 'R-05':
      nextClaim.requested_amount = Math.floor(nextMember.total_balance * 0.75)
      break
    case 'R-06':
      nextMember.kyc.employer_kyc_approved = true
      break
    case 'R-11':
      nextMember.prior_uan_count = 0
      break
    case 'R-12':
      nextMember.nomination_filed = true
      break
    default:
      break
  }
  return { member: nextMember, claim: nextClaim }
}

export function remarkForFailures(rules) {
  const failed = rules.filter((r) => r.status === 'FAIL').map((r) => r.rule_id)
  if (failed.includes('R-01')) return 'RMK-02'
  if (failed.includes('R-03')) return 'RMK-03'
  if (failed.includes('R-02')) return 'RMK-01'
  if (failed.includes('R-04')) return 'RMK-05'
  if (failed.includes('R-05')) return 'RMK-06'
  if (failed.includes('R-11')) return 'RMK-08'
  const warned = rules.filter((r) => r.status === 'WARNING').map((r) => r.rule_id)
  if (warned.includes('R-06')) return 'RMK-04'
  return 'RMK-01'
}

export { RULES }
