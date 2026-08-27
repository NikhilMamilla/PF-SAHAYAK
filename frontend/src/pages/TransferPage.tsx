import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { StatusBadge } from '@/components/StatusBadge'
import { useSession } from '@/context/SessionContext'
import { api } from '@/lib/api'
import { t, tf } from '@/lib/i18n'

export function TransferPage() {
  const { member, setMember, sessionId, claimDraft, lang } = useSession()
  const [step, setStep] = useState(0)
  const needs = (member?.prior_uan_count || 0) > 0

  async function finish() {
    if (!member) return
    const res = await api.simulateFix({
      member_id: member.member_id,
      session_id: sessionId,
      member,
      claim: claimDraft,
      rule_id: 'R-11',
    })
    setMember(res.member)
    setStep(3)
  }

  return (
    <div className="mx-auto max-w-reading space-y-6">
      <div>
        <h1 className="leading-snug break-words">{t(lang, 'tr.title')}</h1>
        <p className="mt-2 leading-relaxed text-muted-foreground">{t(lang, 'tr.lead')}</p>
      </div>
      {!member && (
        <Button asChild>
          <Link to="/demo-login">{t(lang, 'common.demoCta')}</Link>
        </Button>
      )}
      {member && !needs && step === 0 && (
        <StatusBadge status="pass" label={t(lang, 'tr.none')} />
      )}
      {member && needs && step === 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="leading-snug break-words">{t(lang, 'tr.prior')}</CardTitle>
            <CardDescription className="leading-relaxed">
              {tf(lang, 'tr.priorDesc', { name: member.display_name, count: member.prior_uan_count })}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => setStep(1)}>{t(lang, 'tr.start')}</Button>
          </CardContent>
        </Card>
      )}
      {step === 1 && (
        <Card>
          <CardHeader>
            <CardTitle className="leading-snug break-words">{t(lang, 'tr.step1')}</CardTitle>
            <CardDescription className="leading-relaxed">{t(lang, 'tr.step1Desc')}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => setStep(2)}>{t(lang, 'tr.continue')}</Button>
          </CardContent>
        </Card>
      )}
      {step === 2 && (
        <Card>
          <CardHeader>
            <CardTitle className="leading-snug break-words">{t(lang, 'tr.step2')}</CardTitle>
          </CardHeader>
          <CardContent>
            <Button onClick={finish}>{t(lang, 'tr.submit')}</Button>
          </CardContent>
        </Card>
      )}
      {step === 3 && (
        <Card className="border-pass">
          <CardHeader>
            <CardTitle className="leading-snug break-words">{t(lang, 'tr.done')}</CardTitle>
            <CardDescription className="leading-relaxed">{t(lang, 'tr.doneDesc')}</CardDescription>
          </CardHeader>
        </Card>
      )}
    </div>
  )
}
