import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ProgressTracker } from '@/components/ProgressTracker'
import { StatusBadge } from '@/components/StatusBadge'
import { JourneyStrip } from '@/components/claim/JourneyStrip'
import { useSession } from '@/context/SessionContext'
import { api } from '@/lib/api'
import { FIX_STEPS, t, tf } from '@/lib/i18n'

export function FixPath({
  defaultReturn = '/claims/readiness/result',
}: {
  defaultReturn?: string
}) {
  const { fixIssue, member, claimDraft, sessionId, lang, eligibility, setMember, setClaimDraft, setEligibility, setSubmitted } =
    useSession()
  const navigate = useNavigate()
  const [fixed, setFixed] = useState(false)
  const [busy, setBusy] = useState(false)
  const langSeen = useRef(lang)

  useEffect(() => {
    if (!member || !claimDraft) return
    const langChanged = langSeen.current !== lang
    langSeen.current = lang
    if (!langChanged && eligibility) return
    let cancelled = false
    void api
      .checkEligibility({
        member_id: member.member_id,
        session_id: sessionId,
        member,
        claim: claimDraft,
        lang,
      })
      .then((res) => {
        if (!cancelled) setEligibility(res)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [lang, member, claimDraft, sessionId, setEligibility, eligibility])

  if (!fixIssue || !member) {
    return (
      <div className="mx-auto max-w-reading text-center">
        <h1>{t(lang, 'fix.title')}</h1>
        <p className="mt-3 text-muted-foreground">{t(lang, 'fix.empty')}</p>
        <Button className="mt-4" asChild>
          <Link to="/claims/readiness">{t(lang, 'fix.back')}</Link>
        </Button>
      </div>
    )
  }

  const currentMember = member
  const issue = fixIssue
  const steps = FIX_STEPS[lang][issue.rule_id] || issue.steps
  const explanation =
    eligibility?.explanation.per_rule?.[issue.rule_id] || issue.explanation

  async function simulate() {
    setBusy(true)
    try {
      const res = await api.simulateFix({
        member_id: currentMember.member_id,
        session_id: sessionId,
        member: currentMember,
        claim: claimDraft,
        rule_id: issue.rule_id,
      })
      setMember(res.member)
      if (res.claim) setClaimDraft({ ...claimDraft!, ...res.claim, member_id: res.member.member_id })
      setFixed(true)
    } finally {
      setBusy(false)
    }
  }

  async function recheck() {
    setBusy(true)
    try {
      if (claimDraft) {
        const result = await api.checkEligibility({
          member_id: currentMember.member_id,
          session_id: sessionId,
          member: currentMember,
          claim: claimDraft,
          lang,
        })
        setEligibility(result)
      }
      if (issue.returnTo.includes('decoder')) {
        setSubmitted({ claim_id: 'ready', result: 'Ready to resubmit', timeline: ['Rejected', 'Fixed'] })
        navigate('/claims/decoder/result')
      } else {
        navigate(issue.returnTo || defaultReturn)
      }
    } finally {
      setBusy(false)
    }
  }

  function downloadChecklist() {
    const body = [
      t(lang, 'fix.checklistTitle'),
      tf(lang, 'fix.checklistIssue', { name: t(lang, `rule.${issue.rule_id}`) }),
      '',
      ...steps.map((s, i) => `${i + 1}. ${s}`),
      '',
      t(lang, 'fix.checklistFooter'),
    ].join('\n')
    const blob = new Blob([body], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'pf-sahayak-fix-checklist.txt'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="mx-auto max-w-reading space-y-6">
      <ProgressTracker stage={fixed ? 'fixed' : 'checked'} />
      <JourneyStrip current="/claims/readiness/fix" />
      <h1 className="display-cut font-hero text-[clamp(1.5rem,3.4vw,2rem)] font-bold leading-[1.1] tracking-[-0.012em] text-land-ink">
        {t(lang, 'fix.title')}
      </h1>
      <Card className={fixed ? 'border-pass transition-colors duration-200' : 'transition-colors duration-200'}>
        <CardHeader>
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle className="leading-snug break-words">{t(lang, `rule.${fixIssue.rule_id}`)}</CardTitle>
            <StatusBadge status={fixed ? 'pass' : 'fail'} label={fixed ? t(lang, 'fix.applied') : t(lang, 'fix.needed')} />
          </div>
          <CardDescription className="leading-relaxed break-words">{explanation}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <ol className="list-decimal space-y-2 pl-5">
            {steps.map((step) => (
              <li key={step} className="leading-relaxed break-words">{step}</li>
            ))}
          </ol>
          <div className="flex flex-wrap gap-2">
            <Button onClick={simulate} disabled={busy || fixed}>
              {t(lang, 'fix.simulate')}
            </Button>
            <Button variant="outline" onClick={recheck} disabled={!fixed || busy}>
              {t(lang, 'fix.recheck')}
            </Button>
            <Button variant="outline" onClick={downloadChecklist}>
              {t(lang, 'fix.download')}
            </Button>
            <Button variant="ghost" asChild>
              <Link to="/profile/kyc" state={{ returnTo: '/claims/readiness/fix' }}>
                {t(lang, 'fix.kyc')}
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export function FixPathPage() {
  return <FixPath />
}
