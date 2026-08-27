import { useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertTriangle, ArrowLeft, ArrowRight, Check, Info, RotateCcw, Sparkles, Wrench, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ProgressTracker } from '@/components/ProgressTracker'
import { useSession } from '@/context/SessionContext'
import { api } from '@/lib/api'
import { FIX_STEPS, categoryLabel, overallLabel, ruleStatusLabel, t } from '@/lib/i18n'
import { clayCard, emberButton, focusRing, glassCard, neuCard, skeuCard } from '@/components/landing/styles'
import { UnderTheHood } from '@/components/claim/UnderTheHood'
import { ConfidenceTag } from '@/components/claim/ConfidenceTag'
import { WaitNote } from '@/components/claim/WaitNote'
import { FollowUpBox } from '@/components/claim/FollowUpBox'
import { EmployerDraft } from '@/components/claim/EmployerDraft'
import { DownloadSummary } from '@/components/claim/DownloadSummary'
import { ClaimRiskRadar } from '@/components/claim/ClaimRiskRadar'
import { FailureSimulator } from '@/components/claim/FailureSimulator'
import { ResolutionPack } from '@/components/claim/ResolutionPack'
import { JourneyStrip } from '@/components/claim/JourneyStrip'
import type { RuleResult } from '@/types'

const STATUS_TONE: Record<RuleResult['status'], { text: string; dot: string; Icon: typeof Check }> = {
  PASS: { text: 'text-land-jade', dot: 'bg-land-jade', Icon: Check },
  WARNING: { text: 'text-land-saffron', dot: 'bg-land-saffron', Icon: AlertTriangle },
  FAIL: { text: 'text-land-ember', dot: 'bg-land-ember', Icon: X },
  INFO: { text: 'text-land-muted', dot: 'bg-land-muted', Icon: Info },
}

export function ResultPage() {
  const { eligibility, member, claimDraft, sessionId, lang, setFixIssue, setEligibility, setSubmitted, setClaims, intakeExtracted } =
    useSession()
  const navigate = useNavigate()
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

  if (!eligibility || !member || !claimDraft) {
    return (
      <div className={cn(clayCard, 'mx-auto max-w-xl p-7 text-center')}>
        <h1 className="font-heading text-[22px] font-bold text-land-ink">{t(lang, 'result.title')}</h1>
        <p className="mt-2.5 text-[14.5px] leading-relaxed text-land-muted">{t(lang, 'result.runFirst')}</p>
        <Link to="/claims/readiness" className={cn(emberButton, 'mt-5')}>
          {t(lang, 'result.start')}
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
    )
  }

  const currentMember = member
  const currentClaim = claimDraft
  const issues = eligibility.rules.filter((r) => r.status === 'FAIL' || r.status === 'WARNING')
  const stage = eligibility.overall_status === 'READY' ? 'ready' : 'checked'
  const overallTone =
    eligibility.overall_status === 'READY'
      ? 'text-land-jade'
      : eligibility.overall_status === 'NEEDS ATTENTION'
        ? 'text-land-saffron'
        : 'text-land-ember'

  function openFix(ruleId: string, title: string, explanation: string) {
    setFixIssue({
      rule_id: ruleId,
      title,
      explanation,
      steps: FIX_STEPS[lang][ruleId] || FIX_STEPS[lang].GENERIC,
      returnTo: '/claims/readiness/result',
    })
    navigate('/claims/readiness/fix')
  }

  async function submit() {
    const res = await api.submitClaim({
      member_id: currentMember.member_id,
      session_id: sessionId,
      member: currentMember,
      claim: currentClaim,
      lang,
    })
    setSubmitted(res)
    setClaims([
      {
        member_id: currentClaim.member_id,
        category: currentClaim.category,
        stated_reason_category: currentClaim.stated_reason_category,
        requested_amount: currentClaim.requested_amount,
        includes_eps_component: currentClaim.includes_eps_component,
        claim_id: res.claim_id,
        status: res.result === 'Rejected' ? 'Rejected' : 'Settled',
        remark_id: res.remark_id || null,
        timeline: res.timeline,
      },
    ])
    navigate('/claims/status', { state: { submitted: res } })
  }

  async function recheck() {
    const res = await api.checkEligibility({
      member_id: currentMember.member_id,
      session_id: sessionId,
      member: currentMember,
      claim: currentClaim,
      lang,
    })
    setEligibility(res)
  }

  const explanations: Record<string, string> = {}
  for (const rule of eligibility.rules) {
    explanations[rule.rule_id] =
      eligibility.explanation.per_rule?.[rule.rule_id] ||
      eligibility.per_rule_meta?.[rule.rule_id]?.explanation ||
      rule.label
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <ProgressTracker stage={stage} />
      <JourneyStrip current="/claims/readiness/result" />

      <section className={cn(clayCard, 'p-5 sm:p-6')}>
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-land-muted">{t(lang, 'result.title')}</p>
        <h1
          className={cn(
            'display-cut mt-2.5 font-hero text-[clamp(1.6rem,4vw,2.3rem)] font-bold leading-[1.05] tracking-[-0.014em]',
            overallTone,
          )}
        >
          {overallLabel(lang, eligibility.overall_status)}
        </h1>

        <div className="mt-4 flex flex-wrap gap-2">
          <span className="neu rounded-full px-3.5 py-2 text-[12.5px] text-land-ink">
            {categoryLabel(lang, currentClaim.category)}
          </span>
          <span className="neu rounded-full px-3.5 py-2 font-mono text-[12.5px] text-land-ink">
            ₹{currentClaim.requested_amount.toLocaleString('en-IN')}
          </span>
          <span className="neu rounded-full px-3.5 py-2 text-[12.5px] text-land-ink">
            {categoryLabel(lang, currentClaim.stated_reason_category)}
          </span>
          {currentClaim.includes_eps_component && (
            <span className="neu rounded-full px-3.5 py-2 text-[12.5px] text-land-ink">EPS</span>
          )}
        </div>
      </section>

      <section className={cn(glassCard, 'p-5')}>
        <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-land-muted">
          <Sparkles className="h-3.5 w-3.5 text-land-ember" aria-hidden />
          {eligibility.ai_generated ? t(lang, 'result.ai') : t(lang, 'result.template')}
        </p>
        <p className="mt-3 font-ai text-[16.5px] leading-relaxed text-land-ink">{eligibility.explanation.summary}</p>
        <FollowUpBox rules={eligibility.rules} overall={eligibility.overall_status} />
      </section>

      <ClaimRiskRadar rules={eligibility.rules} explanations={explanations} />

      <section className={cn(skeuCard, 'p-5')}>
        <h2 className="font-heading text-[15.5px] font-bold tracking-tight text-land-ink">{t(lang, 'result.issues')}</h2>
        {issues.length === 0 ? (
          <p className="mt-2.5 text-[14px] leading-relaxed text-land-muted">{t(lang, 'result.clear')}</p>
        ) : (
          <ul className="mt-3.5 space-y-2.5">
            {issues.map((rule) => {
              const tone = STATUS_TONE[rule.status]
              const explanation =
                eligibility.explanation.per_rule?.[rule.rule_id] ||
                eligibility.per_rule_meta?.[rule.rule_id]?.explanation ||
                rule.label
              return (
                <li id={`issue-${rule.rule_id}`} key={rule.rule_id} className={cn(neuCard, 'p-4')}>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className={cn('h-2 w-2 shrink-0 rounded-full', tone.dot)} aria-hidden />
                    <h3 className="min-w-0 flex-1 text-[14.5px] font-semibold leading-snug text-land-ink">
                      {t(lang, `rule.${rule.rule_id}`)}
                    </h3>
                    <span className={cn('text-[12px] font-semibold', tone.text)}>
                      {ruleStatusLabel(lang, rule.status)}
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-land-muted">
                      {rule.rule_id}
                    </span>
                  </div>
                  <p className="mt-2 font-ai text-[15px] leading-relaxed text-land-ink">{explanation}</p>
                  <ConfidenceTag rule={rule} />
                  <WaitNote ruleId={rule.rule_id} member={currentMember} claim={currentClaim} />
                  {rule.rule_id === 'R-06' && rule.status === 'WARNING' && (
                    <EmployerDraft situation={`${currentMember.display_name}; ${explanation}`} />
                  )}
                  {rule.rule_id !== 'R-04' && (
                    <button
                      type="button"
                      onClick={() => openFix(rule.rule_id, t(lang, `rule.${rule.rule_id}`), explanation)}
                      className={cn(
                        'neu mt-3 inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-[13px] font-semibold text-land-ember active:neu-inset',
                        focusRing,
                      )}
                    >
                      <Wrench className="h-3.5 w-3.5" aria-hidden />
                      {t(lang, 'result.fix')}
                    </button>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <div className="flex flex-wrap items-center gap-2.5">
        <FailureSimulator member={currentMember} claim={currentClaim} />
        <ResolutionPack
          issues={issues}
          explanations={explanations}
          showHr={issues.some((r) => r.rule_id === 'R-06' && r.status === 'WARNING')}
        />
      </div>

      <UnderTheHood
        extracted={intakeExtracted || currentClaim}
        rules={eligibility.rules}
        overall={eligibility.overall_status}
        explanation={eligibility.explanation.summary}
      />

      <section className={cn(clayCard, 'p-5')}>
        <h2 className="font-heading text-[15.5px] font-bold tracking-tight text-land-ink">{t(lang, 'result.ledger')}</h2>
        <p className="mt-1.5 text-[12.5px] leading-relaxed text-land-muted">{t(lang, 'result.ledgerDesc')}</p>
        <ul className="mt-3.5">
          {eligibility.rules.map((rule) => {
            const tone = STATUS_TONE[rule.status]
            const Icon = tone.Icon
            return (
              <li
                key={rule.rule_id}
                className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-land-line/60 py-2.5 first:border-t-0 first:pt-0"
              >
                <span className={cn('neu flex h-6 w-6 shrink-0 items-center justify-center rounded-full', tone.text)}>
                  <Icon className="h-3.5 w-3.5" aria-hidden />
                </span>
                <span className="min-w-0 flex-1 text-[13.5px] leading-snug text-land-ink">
                  {t(lang, `rule.${rule.rule_id}`)}
                </span>
                <span className="neu-inset rounded-full px-2.5 py-1 text-[11px] text-land-muted">
                  {t(lang, `conf.${rule.source_confidence}`)}
                </span>
                <span className={cn('w-16 text-right text-[12px] font-semibold', tone.text)}>
                  {ruleStatusLabel(lang, rule.status)}
                </span>
              </li>
            )
          })}
        </ul>
      </section>

      <div className="flex flex-wrap items-center gap-2.5">
        {eligibility.overall_status === 'READY' && (
          <button type="button" onClick={() => void submit()} className={emberButton}>
            {t(lang, 'result.submit')}
            <ArrowRight className="h-4 w-4" aria-hidden />
          </button>
        )}
        <button
          type="button"
          onClick={() => void recheck()}
          className={cn(
            'neu inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-[14px] font-semibold text-land-ink hover:text-land-ember active:neu-inset',
            focusRing,
          )}
        >
          <RotateCcw className="h-4 w-4" aria-hidden />
          {t(lang, 'result.recheck')}
        </button>
        <DownloadSummary eligibility={eligibility} />
        <Link
          to="/claims/readiness"
          className={cn(
            'neu inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-[14px] font-semibold text-land-ink hover:text-land-ember active:neu-inset',
            focusRing,
          )}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          {t(lang, 'result.back')}
        </Link>
      </div>
    </div>
  )
}
