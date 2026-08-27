import type { StoredClaim } from '@shared/types'

/** Scenario D rejected claim from 10_MOCK_DATA_SPEC.md. Same shape as backend/src/data/claims.json. */
export const CLAIMS: StoredClaim[] = [
  {
    claim_id: 'clm-2004',
    member_id: 'demo-004',
    category: 'special_circumstances',
    stated_reason_category: 'unemployment',
    requested_amount: 180000,
    includes_eps_component: false,
    status: 'Rejected',
    remark_id: 'RMK-04',
    timeline: ['Submitted', 'Under Examination', 'Rejected'],
  },
]
