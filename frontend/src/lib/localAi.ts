import { REMARKS } from '@/data/remarks'
import { RULES } from '@/lib/ruleEngine'

const CATEGORY_KEYS = [
  ['housing', 'house', 'home loan', 'flat', 'ghar'],
  ['essential_needs', 'medical', 'education', 'marriage', 'school', 'hospital', 'shaadi'],
  ['full_settlement', 'left my job', 'resigned', 'retired', 'retirement', 'full settlement', 'final'],
  ['special_circumstances', 'unemployed', 'unemployment', 'special'],
] as const

export function extractIntake({ free_text = '', known_answers = {} as Record<string, unknown> }) {
  const text = String(free_text).toLowerCase()
  const extracted: Record<string, unknown> = {
    claim_intent: 'withdrawal',
    stated_category_guess: known_answers.stated_category_guess || null,
    employment_status: known_answers.employment_status || null,
    exit_date_iso: known_answers.exit_date_iso || null,
    approx_service_months: known_answers.approx_service_months ?? null,
    requested_amount: known_answers.requested_amount ?? null,
    stated_reason_category: known_answers.stated_reason_category || null,
    includes_eps_component: known_answers.includes_eps_component ?? null,
    kyc: {
      aadhaar_seeded: known_answers.aadhaar_seeded ?? null,
      pan_linked: known_answers.pan_linked ?? null,
      bank_verified: known_answers.bank_verified ?? null,
    },
    notes_for_followup: [] as string[],
  }

  if (!extracted.stated_category_guess) {
    for (const [cat, ...keys] of CATEGORY_KEYS) {
      if (keys.some((k) => text.includes(k))) {
        extracted.stated_category_guess = cat
        break
      }
    }
  }

  if (!extracted.employment_status) {
    if (/left|resign|quit|exited|nikal/.test(text)) extracted.employment_status = 'recently_exited'
    else if (/unemploy/.test(text)) extracted.employment_status = 'long_term_unemployed'
    else if (/still work|employed|current job/.test(text)) extracted.employment_status = 'employed'
  }

  const months = text.match(/(\d+)\s*(month|months|mahine)/)
  const years = text.match(/(\d+)\s*(year|years|saal)/)
  if (extracted.approx_service_months == null) {
    if (months) extracted.approx_service_months = Number(months[1])
    else if (years) extracted.approx_service_months = Number(years[1]) * 12
  }

  const amount = text.match(/₹\s*([\d,]+)/) || text.match(/rs\.?\s*([\d,]+)/) || text.match(/(\d{5,})/)
  if (extracted.requested_amount == null && amount) {
    extracted.requested_amount = Number(amount[1].replace(/,/g, ''))
  }

  if (/pension|eps/.test(text) && extracted.includes_eps_component == null) {
    extracted.includes_eps_component = true
  }

  if (/aadhaar|aadhar/.test(text) && /not|pending|nahi/.test(text)) {
    ;(extracted.kyc as Record<string, unknown>).aadhaar_seeded = false
  }

  const followupFields: [string, unknown][] = [
    ['stated_category_guess', extracted.stated_category_guess],
    ['employment_status', extracted.employment_status],
    ['approx_service_months', extracted.approx_service_months],
    ['requested_amount', extracted.requested_amount],
  ]
  extracted.notes_for_followup = followupFields.filter(([, v]) => v == null).map(([k]) => k)
  return extracted
}

function tokens(text: string) {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9\u0900-\u097f\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 2)
}

function score(a: string, b: string) {
  const ta = new Set(tokens(a))
  const tb = tokens(b)
  if (!tb.length) return 0
  const hits = tb.filter((t) => ta.has(t) || [...ta].some((x) => x.includes(t) || t.includes(x))).length
  return hits / Math.max(tb.length, 1)
}

export function matchRemark({ remark_text, remark_id }: { remark_text?: string; remark_id?: string }) {
  if (remark_id) {
    const exact = REMARKS.find((r) => r.remark_id === remark_id)
    if (exact) {
      return {
        matched_remark_id: exact.remark_id,
        confidence: 1,
        explanation: exact.plain_language,
        fix_steps: exact.fix_steps,
        rule_ids: exact.rule_ids,
      }
    }
  }

  const ranked = REMARKS.map((r) => ({
    remark: r,
    confidence: Math.max(
      score(r.raw_text, remark_text || ''),
      score(r.plain_language, remark_text || ''),
      score(r.plain_language_hi || '', remark_text || ''),
      remark_text?.toLowerCase().includes(r.raw_text.toLowerCase()) ? 0.99 : 0,
    ),
  })).sort((a, b) => b.confidence - a.confidence)

  const top = ranked[0]
  if (top && top.confidence >= 0.6) {
    return {
      matched_remark_id: top.remark.remark_id,
      confidence: Math.min(top.confidence, 0.99),
      explanation: top.remark.plain_language,
      fix_steps: top.remark.fix_steps,
      rule_ids: top.remark.rule_ids,
    }
  }

  return {
    matched_remark_id: null,
    confidence: top ? top.confidence : 0,
    candidates: ranked.slice(0, 3).map((r) => r.remark.remark_id),
    explanation: null,
    fix_steps: [] as string[],
  }
}

export function localizeRemark(
  matched: {
    matched_remark_id: string | null
    explanation: string | null
    fix_steps: string[]
    confidence?: number
    candidates?: string[]
    rule_ids?: string[]
    [k: string]: unknown
  },
  lang = 'en',
) {
  if (lang !== 'hi' || !matched?.matched_remark_id) return matched
  const remark = REMARKS.find((r) => r.remark_id === matched.matched_remark_id)
  if (!remark) return matched
  return {
    ...matched,
    explanation: remark.plain_language_hi || matched.explanation,
    fix_steps: remark.fix_steps_hi || matched.fix_steps,
  }
}

export function templateExplanation(
  overallStatus: string,
  rules: { rule_id: string; status: string; label: string }[],
  lang = 'en',
) {
  const fails = rules.filter((r) => r.status === 'FAIL')
  const warnings = rules.filter((r) => r.status === 'WARNING')
  const per_rule: Record<string, string> = {}

  for (const rule of [...fails, ...warnings]) {
    const meta = RULES.find((r: { rule_id: string }) => r.rule_id === rule.rule_id)
    per_rule[rule.rule_id] = lang === 'hi' ? hindiFor(rule.rule_id) : meta?.user_facing_explanation || rule.label
  }

  let summary: string
  if (lang === 'hi') {
    if (overallStatus === 'READY') {
      summary =
        'आपका दावा इस जाँच के अनुसार दाखिल करने के लिए तैयार दिखता है। नीचे दी गई जानकारी नियम इंजन के परिणामों पर आधारित है, न कि किसी मॉडल के अनुमान पर। आधिकारिक पोर्टल अंतिम शब्द है।'
    } else if (overallStatus === 'NEEDS ATTENTION') {
      summary = `कोई हार्ड फेल नहीं है, लेकिन ${warnings.length} बात पर ध्यान दें। इन्हें ठीक करके दोबारा जाँच करें। कुछ नियम केवल चेतावनी हैं क्योंकि स्रोत असहमत हैं।`
    } else {
      summary = `अभी दावा दाखिल करने के लिए तैयार नहीं है। ${fails.length} समस्या${fails.length > 1 ? 'एँ' : ''} रोक रही है। नीचे प्रत्येक के लिए सादा भाषा में कारण और सुधार कदम हैं।`
    }
  } else if (overallStatus === 'READY') {
    summary =
      'Your claim looks ready to file based on this check. The notes below only restate the rule-engine results — they are not a new eligibility decision. The official EPFO portal is the final word.'
  } else if (overallStatus === 'NEEDS ATTENTION') {
    summary = `Nothing is a hard fail, but ${warnings.length} item${warnings.length > 1 ? 's need' : ' needs'} attention before you file. Review the warnings, fix what you can, and recheck. Some warnings exist because sources disagree — confirm those on the official portal.`
  } else {
    summary = `This claim is not ready to file yet. ${fails.length} issue${fails.length > 1 ? 's' : ''} would likely block it. Each one below includes a plain-language reason and a fix path. This check does not cover every possible EPFO case.`
  }

  return { summary, per_rule, ai_generated: false }
}

function hindiFor(id: string) {
  const map: Record<string, string> = {
    'R-01': 'आपका आधार अभी UAN से लिंक नहीं है। अधिकांश ऑनलाइन दावों के लिए यह ज़रूरी है।',
    'R-02': 'आपका PAN अभी लिंक नहीं है।',
    'R-03': 'बैंक खाता या IFSC सत्यापित नहीं है, इसलिए राशि जमा नहीं हो सकती।',
    'R-04': 'आंशिक निकासी के लिए आमतौर पर 12 महीने की सेवा का उदाहरण नियम है — आधिकारिक पोर्टल पर पुष्टि करें।',
    'R-05': 'आपने शेष राशि के 75% से अधिक माँगा है। यह एक उदाहरण नियम है।',
    'R-06': 'नियोक्ता KYC स्वीकृति पर स्रोत असहमत हैं। यह चेतावनी है, हार्ड फेल नहीं। आधिकारिक पोर्टल पर पुष्टि करें।',
    'R-07': 'आपका बताया कारण चुनी हुई श्रेणी से मेल नहीं खाता — यह रूटिंग चेतावनी है, फेल नहीं।',
    'R-09': 'पूर्ण निपटान की प्रतीक्षा अवधि पर स्रोत असहमत हैं। यह केवल उदाहरण है — आधिकारिक पोर्टल पर पुष्टि करें।',
    'R-10': 'EPS निकासी की 36-महीने की अवधि एक स्रोत से है और सत्यापित नहीं है।',
    'R-11': 'एक से अधिक UAN होने पर दावा अटक सकता है जब तक स्थानांतरण पूरा न हो।',
  }
  return map[id] || id
}

export const CACHED_EXPLANATIONS: Record<string, { en: string; hi: string }> = {
  'demo-001': {
    en: 'Nikhil, your KYC looks complete and this essential-needs amount is within the example 75% cap, so the rule engine marks the claim READY. An info badge notes possible fast-track auto-settlement under ₹5 lakh. This is based only on the listed rule results.',
    hi: 'निखिल, आपका KYC पूरा दिखता है और यह राशि उदाहरण 75% सीमा के अंदर है, इसलिए नियम इंजन दावे को READY मानता है। ₹5 लाख तक तेज़ ऑटो-सेटलमेंट की जानकारी अलग से दी गई है।',
  },
  'demo-002': {
    en: 'Yagna, almost everything looks in order, but Aadhaar is not linked to the UAN. That single fail is why this check is NOT READY. Link Aadhaar and recheck — the engine does not invent any other blocker here.',
    hi: 'यज्ञ, लगभग सब ठीक है, लेकिन आधार UAN से लिंक नहीं है। यही एकमात्र फेल है जिसकी वजह से स्थिति NOT READY है। आधार लिंक करके दोबारा जाँच करें।',
  },
  'demo-003': {
    en: 'Sreemouna, three hard fails are in the way: Aadhaar not linked, bank not verified, and fewer than 12 months of service for a housing withdrawal. There is also a warning about a prior unmerged UAN. Fix the fails first, then recheck.',
    hi: 'श्रीमौना, तीन हार्ड फेल हैं: आधार लिंक नहीं, बैंक सत्यापित नहीं, और हाउसिंग निकासी के लिए 12 महीने से कम सेवा। एक पुराने UAN की चेतावनी भी है। पहले फेल ठीक करें, फिर दोबारा जाँच करें।',
  },
  'demo-004': {
    en: 'Dhanush, the rejection remark matches employer approval pending. Sources disagree on whether employer digital KYC is still required, so the engine raises a WARNING rather than a hard fail. Confirm on the official portal, or simulate the employer confirmation in this prototype.',
    hi: 'धनुष, अस्वीकृति टिप्पणी नियोक्ता स्वीकृति लंबित से मेल खाती है। स्रोत असहमत हैं कि यह अभी भी अनिवार्य है, इसलिए यह WARNING है, हार्ड फेल नहीं।',
  },
}

const INTENTS: Record<string, string[]> = {
  claim: ['claim', 'withdraw', 'withdrawal', 'pf money', 'take out', 'settlement', 'nikal', 'निकाल'],
  transfer: ['transfer', 'merge', 'previous employer', 'old uan', 'one employee', 'purana'],
  kyc: ['kyc', 'aadhaar', 'aadhar', 'pan', 'bank', 'seed', 'link'],
  nomination: ['nomination', 'nominee', 'beneficiary', 'e-nomination'],
  grievance: ['grievance', 'complaint', 'epfigms', 'stuck', 'unresolved'],
  status: ['status', 'track', 'where is my claim', 'tracking', 'settled'],
}

export function detectIntent(freeText = '') {
  const text = freeText.toLowerCase()
  if (!text.trim()) return { intent: 'unclear', confidence: 0, fallback: true }

  let best = { intent: 'unclear', score: 0 }
  for (const [intent, keys] of Object.entries(INTENTS)) {
    const hits = keys.filter((k) => text.includes(k)).length
    if (hits > best.score) best = { intent, score: hits }
  }

  if (best.score === 0) return { intent: 'unclear', confidence: 0.2, fallback: true }
  const confidence = Math.min(0.55 + best.score * 0.2, 0.95)
  return { intent: best.intent, confidence, fallback: true }
}

export const INTENT_ROUTES: Record<string, string | null> = {
  claim: '/claims/readiness',
  transfer: '/transfer',
  kyc: '/profile/kyc',
  nomination: '/nomination',
  grievance: '/grievance',
  status: '/claims/status',
  unclear: null,
}
