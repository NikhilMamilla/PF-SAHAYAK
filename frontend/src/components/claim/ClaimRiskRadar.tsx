import { AlertTriangle, Check, ChevronRight, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { t, tf } from '@/lib/i18n'
import { useSession } from '@/context/SessionContext'
import { scoreReadiness } from '@/lib/riskScore'
import { clayCard, focusRing, neuCard } from '@/components/landing/styles'
import type { RuleResult } from '@/types'

export function ClaimRiskRadar({
  rules,
  explanations,
  onJump,
}: {
  rules: RuleResult[]
  explanations?: Record<string, string>
  onJump?: (ruleId: string) => void
}) {
  const { lang } = useSession()
  const radar = scoreReadiness(rules)
  const tone =
    radar.blocking.length > 0 ? 'text-land-ember' : radar.attention.length > 0 ? 'text-land-saffron' : 'text-land-jade'

  function jump(ruleId: string) {
    document.getElementById(`issue-${ruleId}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    onJump?.(ruleId)
  }

  return (
    <section className={cn(clayCard, 'p-5 sm:p-6')} aria-labelledby="radar-heading">
      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-land-muted">{t(lang, 'radar.kicker')}</p>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
        <h2 id="radar-heading" className="font-heading text-[18px] font-bold tracking-tight text-land-ink">
          {t(lang, 'radar.title')}
        </h2>
        <p className={cn('font-hero text-[clamp(1.8rem,4vw,2.4rem)] font-bold leading-none', tone)}>
          {radar.score}
          <span className="ml-1 text-[16px] font-semibold text-land-muted">/ 100</span>
        </p>
      </div>

      <div
        className="neu-inset mt-4 h-2.5 overflow-hidden rounded-full"
        role="meter"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={radar.score}
        aria-label={t(lang, 'radar.title')}
      >
        <span
          className={cn(
            'block h-full rounded-full',
            radar.blocking.length > 0 ? 'bg-land-ember' : radar.attention.length > 0 ? 'bg-land-saffron' : 'bg-land-jade',
          )}
          style={{ width: `${radar.score}%` }}
        />
      </div>

      <p className="mt-3 text-[12.5px] leading-relaxed text-land-muted">{t(lang, 'radar.disc')}</p>

      <div className="mt-4 grid gap-2 sm:grid-cols-3">
        <Group title={t(lang, 'radar.pass')} items={radar.pass} tone="text-land-jade" Icon={Check} lang={lang} />
        <Group title={t(lang, 'radar.attention')} items={radar.attention} tone="text-land-saffron" Icon={AlertTriangle} lang={lang} />
        <Group title={t(lang, 'radar.block')} items={radar.blocking} tone="text-land-ember" Icon={X} lang={lang} />
      </div>

      <p className="mt-3 font-mono text-[12px] text-land-muted">
        {tf(lang, 'radar.counts', { b: radar.blocking.length, a: radar.attention.length })}
      </p>

      {radar.risks.length > 0 && (
        <div className="mt-5">
          <h3 className="font-heading text-[15px] font-bold text-land-ink">{t(lang, 'wrong.title')}</h3>
          <p className="mt-1 text-[12.5px] text-land-muted">{t(lang, 'wrong.lead')}</p>
          <ul className="mt-3 space-y-2">
            {radar.risks.map((risk) => (
              <li key={risk.rule_id}>
                <button
                  type="button"
                  onClick={() => jump(risk.rule_id)}
                  className={cn(neuCard, 'flex w-full items-start gap-3 p-3.5 text-left', focusRing)}
                >
                  <span
                    className={cn(
                      'mt-0.5 shrink-0 font-mono text-[10px] font-bold uppercase tracking-wider',
                      risk.level === 'high'
                        ? 'text-land-ember'
                        : risk.level === 'medium'
                          ? 'text-land-saffron'
                          : 'text-land-jade',
                    )}
                  >
                    {t(lang, `wrong.${risk.level}`)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13.5px] font-semibold text-land-ink">
                      {explanations?.[risk.rule_id] || t(lang, `rule.${risk.rule_id}`)}
                    </span>
                    <span className="mt-0.5 block font-mono text-[10px] text-land-muted">{risk.rule_id}</span>
                  </span>
                  <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-land-muted" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}

function Group({
  title,
  items,
  tone,
  Icon,
  lang,
}: {
  title: string
  items: RuleResult[]
  tone: string
  Icon: typeof Check
  lang: 'en' | 'hi'
}) {
  return (
    <div className="neu-inset rounded-2xl p-3">
      <p className={cn('font-mono text-[10px] uppercase tracking-[0.14em]', tone)}>{title}</p>
      {items.length === 0 ? (
        <p className="mt-2 text-[12px] text-land-muted">—</p>
      ) : (
        <ul className="mt-2 space-y-1">
          {items.slice(0, 6).map((rule) => (
            <li key={rule.rule_id} className="flex items-center gap-1.5 text-[12.5px] text-land-ink">
              <Icon className={cn('h-3 w-3 shrink-0', tone)} aria-hidden />
              <span className="truncate">{t(lang, `rule.${rule.rule_id}`)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
