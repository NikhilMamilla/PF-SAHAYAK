import { randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const dir = dirname(fileURLToPath(import.meta.url))
const load = (name) => JSON.parse(readFileSync(join(dir, 'data', name), 'utf8'))

export const MEMBERS = load('members.json')
export const CLAIMS = load('claims.json')
export const REMARKS = load('remarks.json')
export const SCENARIOS = load('scenarios.json')
export const RULES = load('rules.json')

const sessions = new Map()

export function listScenarios() {
  return MEMBERS.map((m) => ({
    member_id: m.member_id,
    display_name: m.display_name,
    situation: SCENARIOS[m.member_id].situation,
    thumbnail_status: SCENARIOS[m.member_id].thumbnail_status,
  }))
}

export function findMember(memberId) {
  return MEMBERS.find((m) => m.member_id === memberId) || null
}

export function createSession(memberId) {
  const base = findMember(memberId)
  if (!base) return null
  const session = {
    id: randomUUID(),
    member: structuredClone(base),
    claims: structuredClone(CLAIMS.filter((c) => c.member_id === memberId)),
    lastClaim: null,
  }
  sessions.set(session.id, session)
  return session
}

export function getSession(sessionId) {
  return sessions.get(sessionId) || null
}

export function saveSession(session) {
  sessions.set(session.id, session)
  return session
}

export function findRemark(id) {
  return REMARKS.find((r) => r.remark_id === id) || null
}
