import { evaluateClaim } from '@shared/evaluateClaim'
import type { ClaimRequest, Member, RuleResult } from '@/types'

export type SimKind = 'aadhaar' | 'pan' | 'bank' | 'service' | 'uan' | 'category' | 'employer'

export const SIM_OPTIONS: { kind: SimKind; ruleId: string; labelKey: string }[] = [
  { kind: 'aadhaar', ruleId: 'R-01', labelKey: 'sim.aadhaar' },
  { kind: 'pan', ruleId: 'R-02', labelKey: 'sim.pan' },
  { kind: 'bank', ruleId: 'R-03', labelKey: 'sim.bank' },
  { kind: 'service', ruleId: 'R-04', labelKey: 'sim.service' },
  { kind: 'uan', ruleId: 'R-11', labelKey: 'sim.uan' },
  { kind: 'category', ruleId: 'R-07', labelKey: 'sim.category' },
  { kind: 'employer', ruleId: 'R-06', labelKey: 'sim.employer' },
]

export type SimResult = {
  kind: SimKind
  affectedRule: string
  beforeStatus: string
  afterStatus: string
  beforeRules: RuleResult[]
  afterRules: RuleResult[]
  changed: { rule_id: string; from: string; to: string }[]
}

function applyKind(member: Member, claim: ClaimRequest, kind: SimKind) {
  const nextMember = structuredClone(member)
  const nextClaim = structuredClone(claim)
  let affectedRule = 'R-01'
  switch (kind) {
    case 'aadhaar':
      nextMember.kyc.aadhaar_seeded = false
      affectedRule = 'R-01'
      break
    case 'pan':
      nextMember.kyc.pan_linked = false
      affectedRule = 'R-02'
      break
    case 'bank':
      nextMember.kyc.bank_verified = false
      affectedRule = 'R-03'
      break
    case 'service':
      nextMember.approx_service_months = 6
      affectedRule = 'R-04'
      break
    case 'uan':
      nextMember.prior_uan_count = Math.max(1, nextMember.prior_uan_count)
      affectedRule = 'R-11'
      break
    case 'category':
      nextClaim.category = nextClaim.category === 'housing' ? 'essential_needs' : 'housing'
      affectedRule = 'R-07'
      break
    case 'employer':
      nextMember.kyc.employer_kyc_approved = false
      affectedRule = 'R-06'
      break
  }
  return { nextMember, nextClaim, affectedRule }
}

/** Clone-only. Never writes back to the live persona. */
export function simulateFailure(member: Member, claim: ClaimRequest, kind: SimKind): SimResult {
  const before = evaluateClaim(member, claim)
  const { nextMember, nextClaim, affectedRule } = applyKind(member, claim, kind)
  const after = evaluateClaim(nextMember, nextClaim)
  const beforeMap = new Map(before.rules.map((r: RuleResult) => [r.rule_id, r.status]))
  const changed = after.rules
    .filter((r: RuleResult) => beforeMap.get(r.rule_id) !== r.status)
    .map((r: RuleResult) => ({
      rule_id: r.rule_id,
      from: String(beforeMap.get(r.rule_id) || ''),
      to: r.status,
    }))
  return {
    kind,
    affectedRule,
    beforeStatus: before.overall_status,
    afterStatus: after.overall_status,
    beforeRules: before.rules,
    afterRules: after.rules,
    changed,
  }
}
