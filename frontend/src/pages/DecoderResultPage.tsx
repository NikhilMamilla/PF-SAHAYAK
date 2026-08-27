import { useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ProgressTracker } from '@/components/ProgressTracker'
import { useSession } from '@/context/SessionContext'
import { api } from '@/lib/api'
import { t } from '@/lib/i18n'
import { clayCard, emberButton, glassCard, neuCard, skeuCard } from '@/components/landing/styles'
import { UnderTheHood } from '@/components/claim/UnderTheHood'
import { ConfidenceTag } from '@/components/claim/ConfidenceTag'
import { FollowUpBox } from '@/components/claim/FollowUpBox'
import { EmployerDraft } from '@/components/claim/EmployerDraft'
import { ClaimRiskRadar } from '@/components/claim/ClaimRiskRadar'
import { ResolutionPack } from '@/components/claim/ResolutionPack'
import { JourneyStrip } from '@/components/claim/JourneyStrip'
import { RULES, evaluateClaim } from '@shared/evaluateClaim'
import type { ClaimRequest, RuleResult } from '@/types'

export function DecoderResultPage() {
  const { decode, decodeQuery, fixIssue, setFixIssue, setDecode, submitted, lang, member, sessionId, eligibility, claimDraft, claims } =
    useSession()
  const navigate = useNavigate()
  const ready = submitted?.result === 'Ready to resubmit'
  const langSeen = useRef(lang)

  useEffect(() => {
    if (!decodeQuery) return
    const langChanged = langSeen.current !== lang
    langSeen.current = lang
    if (!langChanged && decode?.matched_remark_id) return
    let cancelled = false
    void api
      .decodeRemark({ ...decodeQuery, member_id: member?.member_id, session_id: sessionId, lang })
      .then((res) => {
        if (!cancelled && res.matched_remark_id) setDecode(res)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [lang, decodeQuery, member?.member_id, sessionId, setDecode, decode?.matched_remark_id])

  if (!decode?.matched_remark_id) {
    return (
      <div className={cn(clayCard, 'mx-auto max-w-xl p-7 text-center')}>
        <h1 className="font-heading text-[22px] font-bold text-land-ink">{t(lang, 'decoder.title')}</h1>
        <p className="mt-2.5 text-[14.5px] leading-relaxed text-land-muted">{t(lang, 'decoder.empty')}</p>
        <Link to="/claims/decoder" className={cn(emberButton, 'mt-5')}>
          {t(lang, 'decoder.open')}
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
    )
  }

  const decoded = decode
  const related: RuleResult[] = (decoded.rule_ids || []).map((id) => {
    const fromEngine = eligibility?.rules.find((r) => r.rule_id === id)
    const meta = RULES.find((r: { rule_id: string }) => r.rule_id === id)
    return (
      fromEngine || {
        rule_id: id,
        status: 'WARNING' as const,
        label: meta?.label || id,
        source_confidence: meta?.source_confidence || 'VERIFIED',
        confidence_status: meta?.confidence_status,
      }
    )
  })
  const followOverall = ready
    ? 'READY'
    : related.some((r) => r.status === 'FAIL')
      ? 'NOT READY'
      : related.some((r) => r.status === 'WARNING')
        ? 'NEEDS ATTENTION'
        : 'READY'

  function goFix() {
    if (fixIssue && decoded) {
      setFixIssue({
        ...fixIssue,
        explanation: decoded.explanation || fixIssue.explanation,
        steps: decoded.fix_steps?.length ? decoded.fix_steps : fixIssue.steps,
        returnTo: '/claims/decoder/result',
      })
    }
    navigate('/claims/readiness/fix')
  }

  const claimForEngine: ClaimRequest | null =
    claimDraft ||
    (member && claims[0]
      ? {
          member_id: member.member_id,
          category: claims[0].category,
          stated_reason_category: claims[0].stated_reason_category,
          requested_amount: claims[0].requested_amount,
          includes_eps_component: claims[0].includes_eps_component,
        }
      : null)
  const engineRules =
    eligibility?.rules?.length
      ? eligibility.rules
      : member && claimForEngine
        ? evaluateClaim(member, claimForEngine).rules
        : related
  const radarRules = engineRules
  const explanations: Record<string, string> = {}
  for (const rule of radarRules) {
    explanations[rule.rule_id] = decoded.explanation || rule.label
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <ProgressTracker stage={ready ? 'ready' : 'checked'} />
      <JourneyStrip current="/claims/decoder" />

      <div className="grid gap-3.5 lg:grid-cols-2">
        <section className={cn(neuCard, 'p-4')}>
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-land-muted">{t(lang, 'decoder.old')}</p>
          <p className="mt-3 font-mono text-[13.5px] leading-relaxed text-land-muted line-through decoration-land-ember/70">
            Status: REJECTED — Remark: {t(lang, `rmk.${decoded.matched_remark_id}`)}
          </p>
        </section>
        <section className={cn(clayCard, 'p-4')}>
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-land-jade">{t(lang, 'decoder.new')}</p>
          <p className="mt-3 font-ai text-[16px] leading-relaxed text-land-ink">{decoded.explanation}</p>
        </section>
      </div>

      <section className={cn(glassCard, 'p-5')}>
        <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-land-muted">
          <Sparkles className="h-3.5 w-3.5 text-land-ember" aria-hidden />
          {decoded.ai_generated ? t(lang, 'result.ai') : t(lang, 'result.template')}
        </p>
        <p className="mt-2 font-mono text-[12px] text-land-muted">{decoded.matched_remark_id}</p>
        <FollowUpBox rules={related} overall={followOverall} />
      </section>

      <ClaimRiskRadar rules={radarRules} explanations={explanations} />

      {related.length > 0 && (
        <section className={cn(skeuCard, 'p-5')}>
          <h2 className="font-heading text-[15.5px] font-bold tracking-tight text-land-ink">{t(lang, 'result.issues')}</h2>
          <ul className="mt-3 space-y-2">
            {related.map((rule) => (
              <li id={`issue-${rule.rule_id}`} key={rule.rule_id} className={cn(neuCard, 'p-3.5')}>
                <p className="text-[14px] font-semibold text-land-ink">
                  {t(lang, `rule.${rule.rule_id}`)}{' '}
                  <span className="font-mono text-[10px] text-land-muted">{rule.rule_id}</span>
                </p>
                <ConfidenceTag rule={rule} />
                {rule.rule_id === 'R-06' && rule.status === 'WARNING' && (
                  <EmployerDraft situation={`${member?.display_name || 'Member'}; ${decoded.explanation}`} />
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className={cn(clayCard, 'p-5')}>
        <h2 className="font-heading text-[15.5px] font-bold tracking-tight text-land-ink">{t(lang, 'decoder.checklist')}</h2>
        <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-[14px] leading-relaxed text-land-ink">
          {(decoded.fix_steps || []).map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        {ready ? (
          <Link to="/claims/status" className={cn(emberButton, 'mt-4')}>
            {t(lang, 'decoder.status')}
          </Link>
        ) : (
          <button type="button" onClick={goFix} className={cn(emberButton, 'mt-4')}>
            {t(lang, 'result.fix')}
          </button>
        )}
      </section>

      <ResolutionPack
        issues={related.filter((r) => r.status === 'FAIL' || r.status === 'WARNING')}
        explanations={explanations}
        showHr={related.some((r) => r.rule_id === 'R-06')}
      />

      <UnderTheHood
        extracted={decodeQuery}
        rules={related.map(({ rule_id, status, label }) => ({ rule_id, status, label }))}
        overall={followOverall}
        explanation={decoded.explanation || undefined}
      />
    </div>
  )
}
