const INTENTS = {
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

export const INTENT_ROUTES = {
  claim: '/claims/readiness',
  transfer: '/transfer',
  kyc: '/profile/kyc',
  nomination: '/nomination',
  grievance: '/grievance',
  status: '/claims/status',
  unclear: null,
}
