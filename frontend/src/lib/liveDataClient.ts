import type { EpfoDataClient } from '@/lib/dataClient'

const disconnected = () => {
  throw new Error('not yet connected — see backend/')
}

/**
 * Stub for the future wiring step.
 * Implement these 6 methods as real fetch() calls against 14_API_SPECIFICATION.md,
 * then flip `dataClient` in frontend/src/config.ts.
 */
export const liveDataClient: EpfoDataClient = {
  getMember: disconnected,
  getScenarios: disconnected,
  intake: disconnected,
  checkEligibility: disconnected,
  decodeRemark: disconnected,
  submitClaim: disconnected,
}
