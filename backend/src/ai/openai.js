/**
 * OpenAI adapter. Every call is a single request/response — no agent loop.
 * If the key is missing or a call fails, callers fall back to stubs/templates.
 */

const MODELS = {
  extract: process.env.OPENAI_EXTRACT_MODEL || 'gpt-4o-mini',
  explain: process.env.OPENAI_EXPLAIN_MODEL || 'gpt-4o-mini',
}

async function chatJson(system, user, temperature = 0.2) {
  const key = process.env.OPENAI_API_KEY
  if (!key) return null

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: MODELS.extract,
      temperature,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user },
      ],
    }),
  })

  if (!response.ok) {
    throw new Error(`openai_${response.status}`)
  }
  const data = await response.json()
  const text = data.choices?.[0]?.message?.content
  if (!text) return null
  return JSON.parse(text)
}

export async function runAi(kind, payload) {
  const key = process.env.OPENAI_API_KEY
  if (!key) return null

  if (kind === 'intent') {
    return chatJson(
      'You map a citizen request about EPFO/PF to one intent. Return JSON {intent, confidence}. intent must be one of: claim, transfer, kyc, nomination, grievance, status, unclear. confidence is 0-1. If unsure, intent=unclear and confidence<0.6. Never invent other intents.',
      `Language hint: ${payload.lang}. Text: ${payload.free_text}`,
    )
  }

  if (kind === 'intake') {
    return chatJson(
      'Extract PF claim intake fields. Return JSON {extracted:{claim_intent,stated_category_guess,employment_status,exit_date_iso,approx_service_months,requested_amount,stated_reason_category,includes_eps_component,kyc:{aadhaar_seeded,pan_linked,bank_verified},notes_for_followup}}. Use null for anything not clearly stated. stated_category_guess must be essential_needs|housing|special_circumstances|full_settlement|unclear|null. Do not guess KYC booleans. Do not assert eligibility.',
      JSON.stringify(payload),
    )
  }

  if (kind === 'explain') {
    const result = await chatJson(
      'You will be given rule evaluation results. Explain ONLY these results in plain language. Do not state or imply any eligibility fact not present in the given results. Do not invent EPFO rules, thresholds, or form numbers. If something is outside the given results, say this check does not cover that and point to the official EPFO portal. For rules marked NEEDS VERIFICATION or PARTIALLY VERIFIED, add a soft caveat to confirm on the official portal. Return JSON {explanation:{summary, per_rule}} where summary is 3-6 sentences and per_rule maps FAIL/WARNING rule_ids to a short explanation. Language: ' +
        payload.lang,
      JSON.stringify({
        overall_status: payload.overall_status,
        rules: payload.rules,
        member_id: payload.member_id,
        goal: payload.goal,
      }),
      0.2,
    )
    return result
  }

  if (kind === 'decode') {
    return chatJson(
      'Match the citizen remark to the closest remark_id from this closed list: RMK-01 KYC not verified; RMK-02 Aadhaar not seeded with UAN; RMK-03 Bank account/IFSC mismatch; RMK-04 Employer approval pending; RMK-05 Claim type not eligible for current service period; RMK-06 Requested amount exceeds permissible limit; RMK-07 Signature/document mismatch; RMK-08 Multiple UAN — transfer pending. Return JSON {matched_remark_id, confidence, candidates}. If confidence<0.6, matched_remark_id must be null and candidates should be 2-3 closest ids. Never fabricate an explanation for an unmatched remark.',
      JSON.stringify({ remark_text: payload.remark_text, remark_id: payload.remark_id }),
    )
  }

  return null
}

void MODELS.explain
