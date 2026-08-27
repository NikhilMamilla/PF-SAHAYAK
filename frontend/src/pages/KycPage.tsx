import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Info } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { StatusBadge } from '@/components/StatusBadge'
import { LangToggle } from '@/components/LangToggle'
import { useSession } from '@/context/SessionContext'
import { api } from '@/lib/api'
import { t, tf } from '@/lib/i18n'

export function KycPage() {
  const { member, setMember, sessionId, claimDraft, lang, setEligibility } = useSession()
  const location = useLocation()
  const navigate = useNavigate()
  const returnTo = (location.state as { returnTo?: string } | null)?.returnTo
  const [message, setMessage] = useState('')
  const [tip, setTip] = useState(false)

  if (!member) {
    return (
      <div className="mx-auto max-w-reading text-center">
        <h1 className="leading-snug break-words">{t(lang, 'kyc.title')}</h1>
        <p className="mt-3 leading-relaxed text-muted-foreground">{t(lang, 'kyc.pick')}</p>
        <Button className="mt-4" asChild>
          <Link to="/demo-login">{t(lang, 'common.demoCta')}</Link>
        </Button>
      </div>
    )
  }

  const current = member

  async function flip(ruleId: string, label: string) {
    const res = await api.simulateFix({
      member_id: current.member_id,
      session_id: sessionId,
      member: current,
      claim: claimDraft,
      rule_id: ruleId,
    })
    setMember(res.member)
    setMessage(tf(lang, 'kyc.flipped', { label }))
    if (returnTo && claimDraft) {
      const check = await api.checkEligibility({
        member_id: res.member.member_id,
        session_id: sessionId,
        member: res.member,
        claim: claimDraft,
        lang,
      })
      setEligibility(check)
      navigate(returnTo)
    }
  }

  const rows = [
    { label: t(lang, 'kyc.aadhaar'), ok: member.kyc.aadhaar_seeded, rule: 'R-01' },
    { label: t(lang, 'kyc.pan'), ok: member.kyc.pan_linked, rule: 'R-02' },
    { label: t(lang, 'kyc.bankIfsc'), ok: member.kyc.bank_verified && !member.kyc.bank_ifsc_mismatch, rule: 'R-03' },
  ]

  return (
    <div className="mx-auto max-w-reading space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="leading-snug break-words">{t(lang, 'kyc.title')}</h1>
          <p className="mt-2 text-muted-foreground">
            {member.display_name} · UAN {member.masked_uan}
          </p>
        </div>
        <LangToggle />
      </div>
      {rows.map((row) => (
        <Card key={row.rule}>
          <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0">
            <div>
              <CardTitle className="text-base">{row.label}</CardTitle>
              <CardDescription className="leading-relaxed">{t(lang, 'kyc.simNote')}</CardDescription>
            </div>
            <StatusBadge status={row.ok ? 'pass' : 'fail'} label={row.ok ? t(lang, 'common.verified') : t(lang, 'common.notVerified')} />
          </CardHeader>
          {!row.ok && (
            <CardContent>
              <Button onClick={() => flip(row.rule, row.label)}>{t(lang, 'kyc.update')}</Button>
            </CardContent>
          )}
        </Card>
      ))}
      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
          <div>
            <CardTitle className="text-base leading-snug break-words">{t(lang, 'kyc.employer')}</CardTitle>
            <CardDescription className="leading-relaxed">{t(lang, 'kyc.employerDesc')}</CardDescription>
          </div>
          <StatusBadge
            status={member.kyc.employer_kyc_approved ? 'pass' : 'warning'}
            label={member.kyc.employer_kyc_approved ? t(lang, 'kyc.approved') : t(lang, 'kyc.pending')}
          />
        </CardHeader>
        <CardContent className="space-y-3">
          <button
            type="button"
            className="inline-flex items-center gap-1 text-small text-primary font-semibold underline-offset-4 hover:underline"
            onClick={() => setTip((v) => !v)}
          >
            <Info className="h-4 w-4" aria-hidden />
            {t(lang, 'kyc.why')}
          </button>
          {tip && <p className="text-small leading-relaxed text-muted-foreground">{t(lang, 'kyc.tip')}</p>}
          {!member.kyc.employer_kyc_approved && (
            <Button variant="outline" onClick={() => flip('R-06', t(lang, 'kyc.employerShort'))}>
              {t(lang, 'kyc.simEmployer')}
            </Button>
          )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0">
          <div>
            <CardTitle className="text-base">{t(lang, 'kyc.nom')}</CardTitle>
            <CardDescription className="leading-relaxed">{t(lang, 'kyc.nomDesc')}</CardDescription>
          </div>
          <StatusBadge
            status={member.nomination_filed ? 'pass' : 'info'}
            label={member.nomination_filed ? t(lang, 'kyc.filed') : t(lang, 'kyc.notFiled')}
          />
        </CardHeader>
        <CardContent>
          <Button variant="outline" asChild>
            <Link to="/nomination">{t(lang, 'kyc.manageNom')}</Link>
          </Button>
        </CardContent>
      </Card>
      {message && <p className="text-pass font-semibold leading-relaxed">{message}</p>}
    </div>
  )
}
