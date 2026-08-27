import type { EpfoDataClient } from '@/lib/dataClient'
import { mockDataClient } from '@/lib/mockDataClient'
// import { liveDataClient } from '@/lib/liveDataClient'

/**
 * THE ONE-LINE SWITCH.
 * Phase 2: mockDataClient (frontend runs fully offline).
 * If shortlisted: implement liveDataClient.ts as fetch() calls, then change this line to liveDataClient.
 */
export const dataClient: EpfoDataClient = mockDataClient

/** Extra mock-only helpers (simulateFix / remarks) — not part of the 6-method seam. */
export { mockDataClient }
