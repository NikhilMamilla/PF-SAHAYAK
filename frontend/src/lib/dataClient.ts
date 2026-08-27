import type { ClaimRequest, DecodeResult, EligibilityResult, IntakeResult, MemberProfile, ScenarioSummary, SubmitResult } from '@shared/types'

/**
 * THE SEAM — every screen talks to data through this interface only.
 * Phase 2: mockDataClient (local JSON / client rule engine).
 * Later: implement liveDataClient as fetch() against backend/, then flip frontend/src/config.ts.
 */
export interface EpfoDataClient {
  getMember(id: string): Promise<MemberProfile>
  getScenarios(): Promise<ScenarioSummary[]>
  intake(memberId: string, freeText: string, known: Partial<ClaimRequest>): Promise<IntakeResult>
  checkEligibility(memberId: string, claim: ClaimRequest, extras?: EligibilityExtras): Promise<EligibilityResult>
  decodeRemark(memberId: string, remarkText: string, extras?: DecodeExtras): Promise<DecodeResult>
  submitClaim(memberId: string, claim: ClaimRequest, extras?: SubmitExtras): Promise<SubmitResult>
}

export type EligibilityExtras = {
  member?: MemberProfile
  lang?: 'en' | 'hi'
  goal?: string
}

export type DecodeExtras = {
  remark_id?: string
  lang?: 'en' | 'hi'
}

export type SubmitExtras = {
  member?: MemberProfile
}
