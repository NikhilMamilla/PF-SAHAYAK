import type { ClaimRequest, Member } from '@/types'

export type WaitWindow = {
  days: number
  onDate: Date
  illustrative: boolean
}

const DAYS_PER_MONTH = 30.44

function fromMonths(months: number, illustrative: boolean): WaitWindow | null {
  if (!Number.isFinite(months) || months <= 0) return null
  const days = Math.max(1, Math.round(months * DAYS_PER_MONTH))
  if (!Number.isFinite(days)) return null
  const onDate = new Date()
  onDate.setDate(onDate.getDate() + days)
  return { days, onDate, illustrative }
}

/**
 * Time-based eligibility remaining for R-04 (12-month service) and R-09
 * (illustrative 2-month full-settlement wait from 09_RULE_ENGINE_SPEC.md).
 * Display-only — does not change the rule engine outcome.
 */
export function waitForRule(ruleId: string, member: Member, claim: ClaimRequest): WaitWindow | null {
  if (ruleId === 'R-04' && claim.category !== 'full_settlement') {
    return fromMonths(12 - member.approx_service_months, false)
  }
  if (ruleId === 'R-09' && claim.category === 'full_settlement') {
    const waited = member.months_since_exit ?? 0
    return fromMonths(Math.max(0, 2 - waited), true)
  }
  return null
}

export function formatWaitDate(date: Date, lang: 'en' | 'hi') {
  return date.toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}
