import { dataClient, mockDataClient } from '@/config'
import { detectIntent, INTENT_ROUTES } from '@/lib/localAi'
import type { ClaimRequest, Member } from '@/types'
import type { DecodeResult } from '@shared/types'

type EligibilityBody = {
  member_id: string
  claim: ClaimRequest
  member?: Member
  lang?: 'en' | 'hi'
  goal?: string
  session_id?: string | null
}

/**
 * Compatibility facade. Screens keep calling `api.*`; every call goes through EpfoDataClient.
 * Extra fields such as session_id are ignored in the mock phase.
 */
export const api = {
  scenarios: () => dataClient.getScenarios(),
  remarks: () => mockDataClient.getRemarks(),
  session: async (member_id: string) => {
    const [member, claims] = await Promise.all([dataClient.getMember(member_id), mockDataClient.getClaims(member_id)])
    return { session_id: `mock-${member_id}`, member, claims }
  },
  intent: async (free_text: string, _lang: string) => {
    await new Promise((r) => setTimeout(r, 400))
    const result = detectIntent(free_text)
    return { ...result, route: INTENT_ROUTES[result.intent] || null }
  },
  intake: (body: { member_id: string; free_text: string; known_answers?: object; lang?: string; session_id?: string | null }) =>
    dataClient.intake(body.member_id, body.free_text, (body.known_answers || {}) as Partial<ClaimRequest>),
  checkEligibility: (body: EligibilityBody) =>
    dataClient.checkEligibility(body.member_id, body.claim, { member: body.member, lang: body.lang, goal: body.goal }),
  decodeRemark: (body: {
    member_id?: string
    remark_text?: string
    remark_id?: string
    lang?: 'en' | 'hi'
    session_id?: string | null
  }): Promise<DecodeResult> =>
    dataClient.decodeRemark(body.member_id || 'demo-004', body.remark_text || '', {
      remark_id: body.remark_id,
      lang: body.lang,
    }) as Promise<DecodeResult>,
  simulateFix: (body: {
    member: Member
    member_id?: string
    session_id?: string | null
    claim?: ClaimRequest | null
    rule_id: string
  }) => mockDataClient.simulateFix(body.member, body.claim || null, body.rule_id),
  submitClaim: (body: { member_id: string; claim: ClaimRequest; member?: Member; session_id?: string | null; lang?: string }) =>
    dataClient.submitClaim(body.member_id, body.claim, { member: body.member }),
}
