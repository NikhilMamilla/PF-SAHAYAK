import { REMARKS } from '../store.js'

function tokens(text) {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9\u0900-\u097f\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 2)
}

function score(a, b) {
  const ta = new Set(tokens(a))
  const tb = tokens(b)
  if (!tb.length) return 0
  const hits = tb.filter((t) => ta.has(t) || [...ta].some((x) => x.includes(t) || t.includes(x))).length
  return hits / Math.max(tb.length, 1)
}

export function matchRemark({ remark_text, remark_id }) {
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
      score(r.raw_text, remark_text),
      score(r.plain_language, remark_text),
      score(r.plain_language_hi || '', remark_text),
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
    fix_steps: [],
  }
}

export function localizeRemark(matched, lang = 'en') {
  if (lang !== 'hi' || !matched?.matched_remark_id) return matched
  const remark = REMARKS.find((r) => r.remark_id === matched.matched_remark_id)
  if (!remark) return matched
  return {
    ...matched,
    explanation: remark.plain_language_hi || matched.explanation,
    fix_steps: remark.fix_steps_hi || matched.fix_steps,
  }
}
