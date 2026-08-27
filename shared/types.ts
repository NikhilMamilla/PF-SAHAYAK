/**
 * Shared field names for frontend, backend JSON, and database/.
 * Mirror of docs/research/10_MOCK_DATA_SPEC.md — do not rename fields independently.
 */

export type StatusKind = 'pass' | 'warning' | 'fail' | 'info'
export type Lang = 'en' | 'hi'

export type Kyc = {
  aadhaar_seeded: boolean
  pan_linked: boolean
  bank_verified: boolean
  bank_ifsc_mismatch: boolean
  employer_kyc_approved: boolean
}

export type MemberProfile = {
  member_id: string
  display_name: string
  masked_uan: string
  kyc: Kyc
  approx_service_months: number
  total_balance: number
  prior_uan_count: number
  nomination_filed: boolean
  months_since_exit: number | null
  employment_status: string
}

export type ClaimRequest = {
  claim_id?: string
  member_id: string
  category: 'essential_needs' | 'housing' | 'special_circumstances' | 'full_settlement'
  stated_reason_category: 'medical' | 'education' | 'marriage' | 'housing' | 'unemployment' | 'retirement' | 'unclear'
  requested_amount: number
  includes_eps_component: boolean
}

export type StoredClaim = ClaimRequest & {
  status: 'Submitted' | 'Under Examination' | 'Settled' | 'Rejected'
  remark_id: string | null
  timeline: string[]
}

export type RuleResult = {
  rule_id: string
  status: 'PASS' | 'WARNING' | 'FAIL' | 'INFO'
  label: string
  source_confidence: string
  /** Underscore form of source_confidence — trust label, not a new eligibility state. */
  confidence_status?: 'VERIFIED' | 'PARTIALLY_VERIFIED' | 'NEEDS_VERIFICATION' | string
}

export type EligibilityResult = {
  overall_status: 'READY' | 'NEEDS ATTENTION' | 'NOT READY'
  rules: RuleResult[]
  explanation: { summary: string; per_rule: Record<string, string> }
  ai_generated?: boolean
  per_rule_meta?: Record<string, { recommended_action?: string | null; fix_target?: string | null; explanation?: string }>
}

export type ScenarioSummary = {
  member_id: string
  display_name: string
  situation: string
  thumbnail_status: string
}

export type IntakeResult = {
  extracted: Record<string, unknown>
  fallback?: boolean
}

export type DecodeResult = {
  matched_remark_id: string | null
  confidence: number
  explanation: string | null
  fix_steps: string[]
  candidates?: string[]
  rule_ids?: string[]
  ai_generated?: boolean
}

export type SubmitResult = {
  claim_id: string
  result: string
  timeline: string[]
  remark_id?: string
}
