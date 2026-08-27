import express from 'express'
import cors from 'cors'
import { applyFix, evaluateClaim, remarkForFailures } from './rules/evaluateClaim.js'
import {
  createSession,
  findMember,
  findRemark,
  getSession,
  listScenarios,
  REMARKS,
  RULES,
  saveSession,
} from './store.js'
import { detectIntent, INTENT_ROUTES } from './ai/intent.js'
import { extractIntake } from './ai/intake.js'
import { CACHED_EXPLANATIONS, templateExplanation } from './ai/explain.js'
import { matchRemark, localizeRemark } from './ai/decode.js'
import { runAi } from './ai/openai.js'

const app = express()

const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  process.env.FRONTEND_ORIGIN,
  process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null,
].filter(Boolean)

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true)
        return
      }
      callback(null, false)
    },
  }),
)
app.use(express.json({ limit: '32kb' }))

const rateBuckets = new Map()
function rateLimit(req, res, next) {
  const ip = req.ip || req.headers['x-forwarded-for'] || 'local'
  const now = Date.now()
  const bucket = rateBuckets.get(ip) || []
  const recent = bucket.filter((t) => now - t < 60_000)
  if (recent.length >= 30) {
    res.status(429).json({
      error: { code: 'rate_limited', message: 'Please wait a moment and try again.' },
    })
    return
  }
  recent.push(now)
  rateBuckets.set(ip, recent)
  next()
}

function fail(res, status, code, message) {
  return res.status(status).json({ error: { code, message } })
}

function sessionOrMember(body) {
  if (body.session_id) {
    const session = getSession(body.session_id)
    if (!session) return { error: 'unknown_session' }
    return { session, member: session.member }
  }
  const member = findMember(body.member_id)
  if (!member) return { error: 'invalid_member_id' }
  return { member: structuredClone(member), session: null }
}

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'pf-sahayak',
    timestamp: new Date().toISOString(),
  })
})

app.get('/api/sample-scenarios', (_req, res) => {
  res.json(listScenarios())
})

app.get('/api/remarks', (_req, res) => {
  res.json(REMARKS.map((r) => ({ remark_id: r.remark_id, raw_text: r.raw_text })))
})

app.post('/api/session', (req, res) => {
  const session = createSession(req.body?.member_id)
  if (!session) return fail(res, 400, 'invalid_member_id', 'Unknown demo member.')
  res.json({
    session_id: session.id,
    member: session.member,
    claims: session.claims,
  })
})

app.post('/api/intent', rateLimit, async (req, res) => {
  const freeText = String(req.body?.free_text || '').slice(0, 500)
  const lang = req.body?.lang === 'hi' ? 'hi' : 'en'
  let result = detectIntent(freeText)
  try {
    const ai = await runAi('intent', { free_text: freeText, lang })
    if (ai) result = { ...ai, fallback: false }
  } catch {
    result = { ...result, fallback: true }
  }
  res.json({ ...result, route: INTENT_ROUTES[result.intent] || null })
})

app.post('/api/intake', rateLimit, async (req, res) => {
  const { member_id, free_text, known_answers, lang } = req.body || {}
  if (!findMember(member_id) && !req.body?.session_id) {
    return fail(res, 400, 'invalid_member_id', 'Unknown demo member.')
  }
  if (!free_text || !String(free_text).trim()) {
    return fail(res, 400, 'invalid_input', 'Please describe what you need in your own words.')
  }
  let extracted = extractIntake({
    free_text: String(free_text).slice(0, 500),
    known_answers: known_answers || {},
  })
  let fallback = true
  try {
    const ai = await runAi('intake', {
      free_text: String(free_text).slice(0, 500),
      known_answers: known_answers || {},
      lang: lang === 'hi' ? 'hi' : 'en',
    })
    if (ai?.extracted) {
      extracted = ai.extracted
      fallback = false
    }
  } catch {
    fallback = true
  }
  res.json({ extracted, fallback })
})

app.post('/api/check-eligibility', rateLimit, async (req, res) => {
  const resolved = sessionOrMember(req.body || {})
  if (resolved.error) return fail(res, 400, resolved.error, 'Unknown member or session.')
  const claim = req.body?.claim
  const allowed = ['essential_needs', 'housing', 'special_circumstances', 'full_settlement']
  if (!claim || !allowed.includes(claim.category)) {
    return fail(res, 400, 'invalid_category', 'Choose a valid withdrawal category.')
  }

  const member = req.body.member ? { ...resolved.member, ...req.body.member, kyc: { ...resolved.member.kyc, ...(req.body.member.kyc || {}) } } : resolved.member
  if (resolved.session) {
    resolved.session.member = member
    resolved.session.lastClaim = claim
    saveSession(resolved.session)
  }

  const { rules, overall_status } = evaluateClaim(member, claim)
  const lang = req.body?.lang === 'hi' ? 'hi' : 'en'
  let explanation = templateExplanation(overall_status, rules, lang)
  const original = findMember(member.member_id)
  const unchanged =
    original &&
    JSON.stringify(original.kyc) === JSON.stringify(member.kyc) &&
    original.approx_service_months === member.approx_service_months &&
    original.prior_uan_count === member.prior_uan_count
  const cached = CACHED_EXPLANATIONS[member.member_id]
  if (unchanged && cached?.[lang]) {
    explanation = { ...explanation, summary: cached[lang], ai_generated: true, cached: true }
  }
  try {
    const ai = await runAi('explain', { rules, overall_status, lang, member_id: member.member_id, goal: req.body?.goal })
    if (ai?.explanation) {
      explanation = { ...ai.explanation, ai_generated: true }
    }
  } catch {
    explanation = { ...explanation, ai_generated: false }
  }

  const perRuleMeta = {}
  for (const rule of rules) {
    const meta = RULES.find((r) => r.rule_id === rule.rule_id)
    perRuleMeta[rule.rule_id] = {
      recommended_action: meta?.recommended_action,
      fix_target: meta?.fix_target,
      explanation: explanation.per_rule?.[rule.rule_id] || meta?.user_facing_explanation,
    }
  }

  res.json({
    overall_status,
    rules,
    explanation: {
      summary: explanation.summary,
      per_rule: explanation.per_rule,
    },
    ai_generated: Boolean(explanation.ai_generated),
    per_rule_meta: perRuleMeta,
  })
})

app.post('/api/decode-remark', rateLimit, async (req, res) => {
  const { remark_text, remark_id, lang } = req.body || {}
  if (!remark_text && !remark_id) {
    return fail(res, 400, 'invalid_input', 'Paste a remark or pick one from the list.')
  }
  const language = lang === 'hi' ? 'hi' : 'en'
  let matched = matchRemark({ remark_text, remark_id })
  try {
    const ai = await runAi('decode', {
      remark_text,
      remark_id,
      lang: language,
    })
    if (ai) matched = { ...matched, ...ai, rule_ids: matched.rule_ids }
  } catch {
    /* keep table lookup */
  }
  res.json(localizeRemark(matched, language))
})

app.post('/api/simulate-fix', (req, res) => {
  const resolved = sessionOrMember(req.body || {})
  if (resolved.error) return fail(res, 400, resolved.error, 'Unknown member or session.')
  const ruleId = req.body?.rule_id
  const claim = req.body?.claim || resolved.session?.lastClaim || {
    category: 'essential_needs',
    stated_reason_category: 'medical',
    requested_amount: 150000,
    includes_eps_component: false,
  }
  const { member, claim: nextClaim } = applyFix(resolved.member, claim, ruleId)
  if (resolved.session) {
    resolved.session.member = member
    resolved.session.lastClaim = nextClaim
    saveSession(resolved.session)
  }
  res.json({ member, claim: nextClaim })
})

app.post('/api/submit-claim', (req, res) => {
  const resolved = sessionOrMember(req.body || {})
  if (resolved.error) return fail(res, 400, resolved.error, 'Unknown member or session.')
  const claim = req.body?.claim
  const allowed = ['essential_needs', 'housing', 'special_circumstances', 'full_settlement']
  if (!claim || !allowed.includes(claim.category)) {
    return fail(res, 400, 'invalid_category', 'Choose a valid withdrawal category.')
  }
  const member = req.body.member
    ? { ...resolved.member, ...req.body.member, kyc: { ...resolved.member.kyc, ...(req.body.member.kyc || {}) } }
    : resolved.member
  const { rules, overall_status } = evaluateClaim(member, claim)
  const claimId = `clm-${Date.now().toString().slice(-6)}`

  if (overall_status === 'NOT READY') {
    const remark_id = remarkForFailures(rules)
    const record = {
      claim_id: claimId,
      member_id: member.member_id,
      ...claim,
      status: 'Rejected',
      remark_id,
      timeline: ['Submitted', 'Under Examination', 'Rejected'],
    }
    if (resolved.session) {
      resolved.session.claims = [record, ...resolved.session.claims]
      saveSession(resolved.session)
    }
    return res.json({
      claim_id: claimId,
      result: 'Rejected',
      remark_id,
      timeline: record.timeline,
    })
  }

  const record = {
    claim_id: claimId,
    member_id: member.member_id,
    ...claim,
    status: 'Settled',
    remark_id: null,
    timeline: ['Submitted', 'Under Examination', 'Action Initiated', 'Settled'],
  }
  if (resolved.session) {
    resolved.session.claims = [record, ...resolved.session.claims]
    saveSession(resolved.session)
  }
  res.json({
    claim_id: claimId,
    result: 'Approved',
    timeline: record.timeline,
  })
})

app.post('/api/draft-employer-message', rateLimit, async (req, res) => {
  const resolved = sessionOrMember(req.body || {})
  if (resolved.error) return fail(res, 400, resolved.error, 'Unknown member or session.')
  if (req.body?.rule_id && req.body.rule_id !== 'R-06') {
    return fail(res, 400, 'invalid_rule', 'Only R-06 drafts an employer message.')
  }
  const name = resolved.member.display_name
  let draft_text = `Hello, I am ${name}. I am preparing an EPF claim. Some sources say employer digital KYC confirmation may still be needed (rule R-06 — this may not apply in every case). Could you please check my KYC status on the EPFO portal and confirm? Thank you.`
  try {
    const ai = await runAi('explain', {
      rules: [{ rule_id: 'R-06', status: 'WARNING', label: 'Employer KYC approval' }],
      overall_status: 'NEEDS ATTENTION',
      lang: req.body?.lang === 'hi' ? 'hi' : 'en',
      member_id: resolved.member.member_id,
      goal: 'Draft a 3-4 sentence polite HR message asking to confirm digital KYC. Do not invent facts. R-06 is a warning only.',
    })
    if (ai?.explanation?.summary) draft_text = ai.explanation.summary
  } catch {
    /* keep grounded fallback */
  }
  res.json({ draft_text })
})

app.get('/api/remarks/:id', (req, res) => {
  const remark = findRemark(req.params.id)
  if (!remark) return fail(res, 404, 'not_found', 'Unknown remark.')
  res.json(remark)
})

app.use((err, _req, res, _next) => {
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({
      error: { code: 'invalid_json', message: 'Request body must be valid JSON.' },
    })
  }
  console.error(err)
  res.status(500).json({
    error: { code: 'internal_error', message: 'Something went wrong. Please try again.' },
  })
})

export default app
