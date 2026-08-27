import type { RuleResult } from '@/types'

const ALWAYS_CAVEAT = new Set(['R-06', 'R-09', 'R-10'])

export function confidenceKey(rule: Pick<RuleResult, 'rule_id' | 'source_confidence' | 'confidence_status'>) {
  const raw = (rule.confidence_status || rule.source_confidence || 'VERIFIED').replaceAll(' ', '_')
  if (ALWAYS_CAVEAT.has(rule.rule_id)) return 'NEEDS_VERIFICATION'
  if (raw === 'PARTIALLY_VERIFIED' || raw === 'PARTIALLY') return 'PARTIALLY_VERIFIED'
  if (raw === 'NEEDS_VERIFICATION' || raw === 'NEEDS') return 'NEEDS_VERIFICATION'
  return 'VERIFIED'
}
