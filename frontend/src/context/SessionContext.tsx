import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { ClaimRequest, EligibilityResponse, Lang, Member, StoredClaim } from '@/types'
import { api } from '@/lib/api'

type FixIssue = {
  rule_id: string
  title: string
  explanation: string
  steps: string[]
  returnTo: string
}

type SessionValue = {
  sessionId: string | null
  member: Member | null
  claims: StoredClaim[]
  claimDraft: ClaimRequest | null
  eligibility: EligibilityResponse | null
  decode: {
    matched_remark_id: string | null
    explanation: string | null
    fix_steps: string[]
    rule_ids?: string[]
    ai_generated?: boolean
  } | null
  submitted: { claim_id: string; result: string; timeline: string[]; remark_id?: string } | null
  fixIssue: FixIssue | null
  decodeQuery: { remark_text?: string; remark_id?: string } | null
  lang: Lang
  setLang: (lang: Lang) => void
  setDecodeQuery: (query: { remark_text?: string; remark_id?: string } | null) => void
  selectPersona: (memberId: string) => Promise<void>
  setMember: (member: Member) => void
  setClaimDraft: (claim: ClaimRequest | null) => void
  setEligibility: (value: EligibilityResponse | null) => void
  setDecode: SessionValue['decode'] extends infer T ? (value: T) => void : never
  setSubmitted: SessionValue['submitted'] extends infer T ? (value: T) => void : never
  setFixIssue: (issue: FixIssue | null) => void
  setClaims: (claims: StoredClaim[]) => void
  intakeExtracted: Record<string, unknown> | null
  setIntakeExtracted: (value: Record<string, unknown> | null) => void
}

const SessionContext = createContext<SessionValue | null>(null)

export function SessionProvider({ children }: { children: ReactNode }) {
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [member, setMember] = useState<Member | null>(null)
  const [claims, setClaims] = useState<StoredClaim[]>([])
  const [claimDraft, setClaimDraft] = useState<ClaimRequest | null>(null)
  const [eligibility, setEligibility] = useState<EligibilityResponse | null>(null)
  const [decode, setDecode] = useState<SessionValue['decode']>(null)
  const [submitted, setSubmitted] = useState<SessionValue['submitted']>(null)
  const [fixIssue, setFixIssue] = useState<FixIssue | null>(null)
  const [lang, setLang] = useState<Lang>(() => {
    try {
      const stored = localStorage.getItem('pf-sahayak-lang')
      return stored === 'hi' || stored === 'en' ? stored : 'en'
    } catch {
      return 'en'
    }
  })
  const [decodeQuery, setDecodeQuery] = useState<{ remark_text?: string; remark_id?: string } | null>(null)
  const [intakeExtracted, setIntakeExtracted] = useState<Record<string, unknown> | null>(null)

  useEffect(() => {
    document.documentElement.lang = lang
    try {
      localStorage.setItem('pf-sahayak-lang', lang)
    } catch {
      /* ignore quota / private mode */
    }
  }, [lang])

  const value = useMemo<SessionValue>(
    () => ({
      sessionId,
      member,
      claims,
      claimDraft,
      eligibility,
      decode,
      submitted,
      fixIssue,
      lang,
      decodeQuery,
      setLang,
      setDecodeQuery,
      selectPersona: async (memberId: string) => {
        const data = await api.session(memberId)
        setSessionId(data.session_id)
        setMember(data.member)
        setClaims(data.claims)
        setEligibility(null)
        setDecode(null)
        setSubmitted(null)
        setFixIssue(null)
        setClaimDraft(null)
        setDecodeQuery(null)
        setIntakeExtracted(null)
      },
      setMember,
      setClaimDraft,
      setEligibility,
      setDecode,
      setSubmitted,
      setFixIssue,
      setClaims,
      intakeExtracted,
      setIntakeExtracted,
    }),
    [sessionId, member, claims, claimDraft, eligibility, decode, submitted, fixIssue, lang, decodeQuery, intakeExtracted],
  )

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}

export function useSession() {
  const ctx = useContext(SessionContext)
  if (!ctx) throw new Error('useSession must be used within SessionProvider')
  return ctx
}
