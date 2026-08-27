/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_FIREBASE_API_KEY: string
  readonly VITE_FIREBASE_AUTH_DOMAIN: string
  readonly VITE_FIREBASE_PROJECT_ID: string
  readonly VITE_FIREBASE_APP_ID: string
  readonly VITE_MISTRAL_API_KEY?: string
  readonly VITE_MISTRAL_MODEL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

declare module '@shared/evaluateClaim' {
  export function evaluateClaim(
    memberProfile: import('@/types').Member,
    claimRequest: import('@/types').ClaimRequest,
  ): { rules: import('@/types').RuleResult[]; overall_status: import('@/types').EligibilityResponse['overall_status'] }
  export function deriveOverallStatus(rules: { status: string }[]): string
  export function applyFix<M, C>(member: M, claim: C, ruleId: string): { member: M; claim: C }
  export function remarkForFailures(rules: { status: string; rule_id: string }[]): string
  export const RULES: Array<{
    rule_id: string
    label: string
    source_confidence: string
    confidence_status?: string
    recommended_action?: string | null
    user_facing_explanation?: string
    fix_target?: string | null
  }>
}
