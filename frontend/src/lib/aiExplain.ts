/**
 * Prompt layer. The rule engine has already decided the outcome before anything
 * here runs — these helpers only translate a decided result into plain language,
 * and every one of them may return null so the local template takes over.
 */

import { askMistral } from '@/lib/mistral'
import type { ClaimRequest, MemberProfile, RuleResult } from '@shared/types'

type Lang = 'en' | 'hi'

const VOICE = 'Write for a worried Indian EPF member. Simple words. No jargon.'
const LIMITS = 'At most 2 short sentences, under 40 words. No markdown, no lists, no headings.'
const GROUNDING =
  'Use only the facts given to you. Never invent rules, amounts, dates or timelines. Never say the claim is approved or rejected — you are explaining a check, not deciding it.'

function langLine(lang: Lang) {
  return lang === 'hi' ? 'Reply in Hindi (Devanagari).' : 'Reply in English.'
}

function ruleLine(rule: RuleResult) {
  return `${rule.rule_id} ${rule.label} → ${rule.status}`
}

export async function aiEligibilitySummary(
  member: MemberProfile,
  claim: ClaimRequest,
  rules: RuleResult[],
  overall: string,
  lang: Lang,
) {
  const notable = rules.filter((r) => r.status === 'FAIL' || r.status === 'WARNING')
  const facts = [
    `Member: ${member.display_name}`,
    `Overall result from the rule engine: ${overall}`,
    `Claim: ${claim.category.replaceAll('_', ' ')}, purpose ${claim.stated_reason_category}, amount Rs ${claim.requested_amount}`,
    notable.length > 0
      ? `Rules that are not clean:\n${notable.map(ruleLine).join('\n')}`
      : 'Every rule passed or is informational only.',
  ].join('\n')

  const cacheKey = [
    'elig',
    lang,
    overall,
    claim.category,
    claim.stated_reason_category,
    claim.requested_amount,
    rules.map((r) => `${r.rule_id}${r.status[0]}`).join(''),
  ].join('|')

  return askMistral({
    cacheKey,
    maxTokens: 110,
    system: `You are PF Sahayak, an EPF claim explainer. ${VOICE} ${GROUNDING} Say what the result means and what the member should do next. ${LIMITS} ${langLine(lang)}`,
    user: facts,
  })
}

export async function aiRemarkExplanation(
  rawRemark: string,
  sourcedPlainLanguage: string,
  ruleIds: string[],
  lang: Lang,
) {
  const cacheKey = ['remark', lang, ruleIds.join(','), sourcedPlainLanguage.slice(0, 60)].join('|')

  return askMistral({
    cacheKey,
    maxTokens: 90,
    system: `You are PF Sahayak, explaining an EPFO claim rejection remark. ${VOICE} ${GROUNDING} Rewrite the researched explanation so it feels personal and calm, and keep its meaning exactly. ${LIMITS} ${langLine(lang)}`,
    user: `Official remark text: ${rawRemark || '(not provided)'}\nResearched explanation to rephrase: ${sourcedPlainLanguage}\nRelated rules: ${ruleIds.join(', ') || 'none'}`,
  })
}

type Extracted = {
  stated_category_guess?: string | null
  stated_reason_category?: string | null
  employment_status?: string | null
  approx_service_months?: number | null
  requested_amount?: number | null
  includes_eps_component?: boolean | null
}

const CATEGORIES = ['essential_needs', 'housing', 'special_circumstances', 'full_settlement']
const REASONS = ['medical', 'education', 'marriage', 'housing', 'unemployment', 'retirement', 'unclear']
const STATUSES = ['employed', 'recently_exited', 'long_term_unemployed']

function enumOrNull(value: unknown, allowed: string[]) {
  return typeof value === 'string' && allowed.includes(value) ? value : null
}

function numberOrNull(value: unknown, max: number) {
  const n = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(n) && n > 0 && n <= max ? Math.round(n) : null
}

/** Structured intake. Anything the model returns is validated against the allowed values. */
export async function aiIntake(freeText: string): Promise<Extracted | null> {
  const trimmed = freeText.trim().slice(0, 500)
  if (!trimmed) return null

  const text = await askMistral({
    cacheKey: `intake|${trimmed.toLowerCase()}`,
    maxTokens: 200,
    json: true,
    system:
      'Extract EPF claim facts from the member\'s own words. Reply with JSON only, no prose. Keys: stated_category_guess (essential_needs|housing|special_circumstances|full_settlement), stated_reason_category (medical|education|marriage|housing|unemployment|retirement|unclear), employment_status (employed|recently_exited|long_term_unemployed), approx_service_months (number), requested_amount (number in rupees), includes_eps_component (boolean). Use null for anything not clearly stated. Never guess an amount.',
    user: trimmed,
  })
  if (!text) return null

  try {
    const raw = JSON.parse(text) as Record<string, unknown>
    return {
      stated_category_guess: enumOrNull(raw.stated_category_guess, CATEGORIES),
      stated_reason_category: enumOrNull(raw.stated_reason_category, REASONS),
      employment_status: enumOrNull(raw.employment_status, STATUSES),
      approx_service_months: numberOrNull(raw.approx_service_months, 600),
      requested_amount: numberOrNull(raw.requested_amount, 10_000_000),
      includes_eps_component: typeof raw.includes_eps_component === 'boolean' ? raw.includes_eps_component : null,
    }
  } catch {
    return null
  }
}

const OUTSIDE = /\b(brother|sister|spouse|wife|husband|parent|child|someone else|another person|भाई|बहन|पति|पत्नी)\b/i

export async function aiFollowUp(question: string, rules: RuleResult[], overall: string, lang: Lang) {
  const trimmed = question.trim().slice(0, 240)
  if (!trimmed) return lang === 'hi' ? 'कृपया एक प्रश्न लिखें।' : 'Please write a question.'
  if (OUTSIDE.test(trimmed)) {
    return lang === 'hi'
      ? 'यह इस जाँच के बाहर है — आधिकारिक EPFO पोर्टल पर देखें।'
      : "That's outside what this check covers — please check the official EPFO portal."
  }

  const live = await askMistral({
    cacheKey: `follow|${lang}|${overall}|${trimmed.toLowerCase()}|${rules.map((r) => r.rule_id + r.status[0]).join('')}`,
    maxTokens: 90,
    system: `You answer one follow-up about an EPF readiness check. ${VOICE} ${GROUNDING} Use only these already-computed rule results. If the question is about another person or anything not in the rules, say it is outside this check and to use the official EPFO portal. ${LIMITS} ${langLine(lang)}`,
    user: `Overall: ${overall}\nRules:\n${rules.map(ruleLine).join('\n')}\nQuestion: ${trimmed}`,
  })
  if (live) return live

  const notable = rules.filter((r) => r.status === 'FAIL' || r.status === 'WARNING')
  if (notable.length === 0) {
    return lang === 'hi'
      ? 'इस जाँच में कोई रोक नहीं मिली। आधिकारिक पोर्टल पर अंतिम पुष्टि करें।'
      : 'This check found no blockers. Confirm the final details on the official EPFO portal.'
  }
  return lang === 'hi'
    ? `यह जाँच केवल इन्हीं नियमों पर है: ${notable.map((r) => r.rule_id).join(', ')}। नया पात्रता निर्णय नहीं निकाला गया।`
    : `This check only covers these rules: ${notable.map((r) => r.rule_id).join(', ')}. No new eligibility outcome was derived.`
}

export async function aiEmployerDraft(situation: string, lang: Lang) {
  const live = await askMistral({
    cacheKey: `hr|${lang}|${situation.slice(0, 80)}`,
    maxTokens: 140,
    system: `Draft a short polite email (3-4 sentences) from an EPF member to HR/payroll asking them to digitally confirm KYC on the EPFO portal. ${GROUNDING} Rule R-06 is a WARNING only — sources disagree, so do not claim it is definitely required. No invented names, dates or claim IDs. ${langLine(lang)}`,
    user: situation || 'Employer KYC approval is flagged as needs verification (R-06).',
  })
  if (live) return live
  return lang === 'hi'
    ? 'नमस्ते, मैं अपने EPF दावे की जाँच कर रहा/रही हूँ। कुछ स्रोत कहते हैं कि नियोक्ता की डिजिटल KYC पुष्टि अभी भी चाहिए हो सकती है (नियम R-06 — यह हर मामले में लागू नहीं हो सकता)। क्या आप EPFO पोर्टल पर मेरी KYC स्थिति की पुष्टि कर सकते हैं? धन्यवाद।'
    : 'Hello, I am preparing an EPF claim. Some sources say employer digital KYC confirmation may still be needed (rule R-06 — this may not apply in every case). Could you please check my KYC status on the EPFO portal and confirm? Thank you.'
}
