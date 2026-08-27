import { MEMBERS } from '@/data/members'
import { CLAIMS } from '@/data/claims'
import { REMARKS } from '@/data/remarks'
import { evaluateClaim, applyFix, remarkForFailures, RULES } from '@/lib/ruleEngine'
import {
  CACHED_EXPLANATIONS,
  extractIntake,
  localizeRemark,
  matchRemark,
  templateExplanation,
} from '@/lib/localAi'
import { aiEligibilitySummary, aiIntake, aiRemarkExplanation } from '@/lib/aiExplain'
import type { ClaimRequest, DecodeResult, MemberProfile } from '@shared/types'
import type { DecodeExtras, EligibilityExtras, EpfoDataClient, SubmitExtras } from '@/lib/dataClient'

const SITUATIONS: Record<string, { situation: string; thumbnail_status: string }> = {
  'demo-001': {
    situation: 'All KYC verified — ready to file a typical essential-needs claim.',
    thumbnail_status: 'READY',
  },
  'demo-002': {
    situation: 'Aadhaar is not linked yet — one clear issue before filing.',
    thumbnail_status: 'NOT READY',
  },
  'demo-003': {
    situation: 'Several gaps: Aadhaar, bank, short service, and a prior UAN.',
    thumbnail_status: 'NOT READY',
  },
  'demo-004': {
    situation: 'A rejected claim is on file — employer approval pending.',
    thumbnail_status: 'REJECTED',
  },
}

function wait(ms = 400) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function cloneMember(id: string): MemberProfile {
  const found = MEMBERS.find((m) => m.member_id === id)
  if (!found) throw new Error('Unknown demo member.')
  return structuredClone(found)
}

/**
 * Local mock client — the only data implementation the frontend uses in Phase 2.
 * No network. Rule engine + cached/template AI run in the browser.
 */
export const mockDataClient: EpfoDataClient & {
  getClaims(id: string): Promise<typeof CLAIMS>
  getRemarks(): Promise<{ remark_id: string; raw_text: string }[]>
  simulateFix(member: MemberProfile, claim: ClaimRequest | null, ruleId: string): Promise<{ member: MemberProfile; claim: ClaimRequest }>
} = {
  async getMember(id) {
    await wait()
    return cloneMember(id)
  },

  async getScenarios() {
    await wait()
    return MEMBERS.map((m) => ({
      member_id: m.member_id,
      display_name: m.display_name,
      situation: SITUATIONS[m.member_id].situation,
      thumbnail_status: SITUATIONS[m.member_id].thumbnail_status,
    }))
  },

  async getClaims(id) {
    await wait(300)
    return structuredClone(CLAIMS.filter((c) => c.member_id === id))
  },

  async getRemarks() {
    await wait(300)
    return REMARKS.map((r) => ({ remark_id: r.remark_id, raw_text: r.raw_text }))
  },

  async intake(_memberId, freeText, known) {
    const text = String(freeText || '').trim()
    if (!text) {
      throw new Error('Please describe what you need in your own words.')
    }
    const keyword = extractIntake({ free_text: text.slice(0, 500), known_answers: known })
    const ai = await aiIntake(text)
    if (!ai) {
      await wait(200)
      return { extracted: keyword, fallback: true }
    }
    // Model output wins where it is confident; keyword extraction fills the rest.
    const extracted = { ...keyword }
    for (const [key, value] of Object.entries(ai)) {
      if (value !== null && value !== undefined) extracted[key] = value
    }
    return { extracted, fallback: false }
  },

  async checkEligibility(memberId, claim, extras?: EligibilityExtras) {
    await wait()
    const member = extras?.member || cloneMember(memberId)
    const { rules, overall_status } = evaluateClaim(member, claim)
    const lang = extras?.lang === 'hi' ? 'hi' : 'en'
    let explanation = templateExplanation(overall_status, rules, lang)
    const original = MEMBERS.find((m) => m.member_id === member.member_id)
    const unchanged =
      original &&
      JSON.stringify(original.kyc) === JSON.stringify(member.kyc) &&
      original.approx_service_months === member.approx_service_months &&
      original.prior_uan_count === member.prior_uan_count
    const cached = unchanged ? CACHED_EXPLANATIONS[member.member_id] : undefined
    // Live Mistral first. On any miss (rate limit, timeout, no key) keep the
    // local template — or the persona's cached copy if the profile is unchanged.
    const live = await aiEligibilitySummary(member, claim, rules, overall_status, lang)
    if (live) {
      explanation = { ...explanation, summary: live, ai_generated: true }
    } else if (cached?.[lang]) {
      explanation = { ...explanation, summary: cached[lang], ai_generated: false }
    }
    const per_rule_meta: Record<string, { recommended_action?: string | null; fix_target?: string | null; explanation?: string }> = {}
    for (const rule of rules) {
      const meta = RULES.find((r: { rule_id: string }) => r.rule_id === rule.rule_id)
      per_rule_meta[rule.rule_id] = {
        recommended_action: meta?.recommended_action,
        fix_target: meta?.fix_target,
        explanation: explanation.per_rule?.[rule.rule_id] || meta?.user_facing_explanation,
      }
    }
    return {
      overall_status,
      rules,
      explanation: { summary: explanation.summary, per_rule: explanation.per_rule },
      ai_generated: Boolean(explanation.ai_generated),
      per_rule_meta,
    }
  },

  async decodeRemark(_memberId, remarkText, extras?: DecodeExtras) {
    await wait()
    if (!remarkText && !extras?.remark_id) {
      throw new Error('Paste a remark or pick one from the list.')
    }
    const matched = matchRemark({ remark_text: remarkText, remark_id: extras?.remark_id })
    const localized = localizeRemark(matched, extras?.lang === 'hi' ? 'hi' : 'en') as DecodeResult
    if (!localized.matched_remark_id || !localized.explanation) return localized

    const source = REMARKS.find((r) => r.remark_id === localized.matched_remark_id)
    const live = await aiRemarkExplanation(
      remarkText || source?.raw_text || '',
      localized.explanation,
      localized.rule_ids || [],
      extras?.lang === 'hi' ? 'hi' : 'en',
    )
    return live ? { ...localized, explanation: live, ai_generated: true } : localized
  },

  async submitClaim(memberId, claim, extras?: SubmitExtras) {
    await wait()
    const member = extras?.member || cloneMember(memberId)
    const { rules, overall_status } = evaluateClaim(member, claim)
    const claimId = `clm-${Date.now().toString().slice(-6)}`
    if (overall_status === 'NOT READY') {
      const remark_id = remarkForFailures(rules)
      return {
        claim_id: claimId,
        result: 'Rejected',
        remark_id,
        timeline: ['Submitted', 'Under Examination', 'Rejected'],
      }
    }
    return {
      claim_id: claimId,
      result: 'Approved',
      timeline: ['Submitted', 'Under Examination', 'Action Initiated', 'Settled'],
    }
  },

  async simulateFix(member, claim, ruleId) {
    await wait(300)
    const fallback: ClaimRequest = claim || {
      member_id: member.member_id,
      category: 'essential_needs',
      stated_reason_category: 'medical',
      requested_amount: 150000,
      includes_eps_component: false,
    }
    return applyFix(member, fallback, ruleId)
  },
}
