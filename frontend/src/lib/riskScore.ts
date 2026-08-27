import type { RuleResult } from '@/types'

/** Display-only weights. Never used to decide PASS / FAIL. */
export const RISK_WEIGHT = {
  FAIL: 16,
  WARNING: 6,
  PASS: 0,
  INFO: 0,
} as const

export type RiskLevel = 'high' | 'medium' | 'low'

export type RiskItem = {
  rule_id: string
  status: RuleResult['status']
  level: RiskLevel
  label: string
}

export type RiskRadar = {
  score: number
  pass: RuleResult[]
  attention: RuleResult[]
  blocking: RuleResult[]
  info: RuleResult[]
  risks: RiskItem[]
}

function clamp(n: number) {
  return Math.max(0, Math.min(100, n))
}

function riskLevel(rule: RuleResult): RiskLevel {
  if (rule.status === 'FAIL') return 'high'
  if (rule.rule_id === 'R-06' || rule.rule_id === 'R-09' || rule.rule_id === 'R-10') return 'low'
  return 'medium'
}

/**
 * Communication-layer score from already-computed rule results.
 * Does not change eligibility. Same input → same score.
 */
export function scoreReadiness(rules: RuleResult[]): RiskRadar {
  const pass = rules.filter((r) => r.status === 'PASS')
  const attention = rules.filter((r) => r.status === 'WARNING')
  const blocking = rules.filter((r) => r.status === 'FAIL')
  const info = rules.filter((r) => r.status === 'INFO')

  const deducted =
    blocking.length * RISK_WEIGHT.FAIL + attention.length * RISK_WEIGHT.WARNING
  const score = clamp(100 - deducted)

  const risks: RiskItem[] = [...blocking, ...attention]
    .map((rule) => ({
      rule_id: rule.rule_id,
      status: rule.status,
      level: riskLevel(rule),
      label: rule.label,
    }))
    .sort((a, b) => {
      const order = { high: 0, medium: 1, low: 2 }
      return order[a.level] - order[b.level]
    })

  return { score, pass, attention, blocking, info, risks }
}
