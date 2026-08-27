const CATEGORY_KEYS = [
  ['housing', 'house', 'home loan', 'flat', 'ghar'],
  ['essential_needs', 'medical', 'education', 'marriage', 'school', 'hospital', 'shaadi'],
  ['full_settlement', 'left my job', 'resigned', 'retired', 'retirement', 'full settlement', 'final'],
  ['special_circumstances', 'unemployed', 'unemployment', 'special'],
]

export function extractIntake({ free_text = '', known_answers = {} }) {
  const text = String(free_text).toLowerCase()
  const extracted = {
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
    notes_for_followup: [],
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
    extracted.kyc.aadhaar_seeded = false
  }

  const followupFields = [
    ['stated_category_guess', extracted.stated_category_guess],
    ['employment_status', extracted.employment_status],
    ['approx_service_months', extracted.approx_service_months],
    ['requested_amount', extracted.requested_amount],
  ]
  extracted.notes_for_followup = followupFields.filter(([, v]) => v == null).map(([k]) => k)

  return extracted
}
