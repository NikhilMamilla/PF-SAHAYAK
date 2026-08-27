import { useEffect, useState } from 'react'
import { FlaskConical, RotateCcw, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { overallLabel, t } from '@/lib/i18n'
import { useSession } from '@/context/SessionContext'
import { SIM_OPTIONS, simulateFailure, type SimKind, type SimResult } from '@/lib/simulateFailure'
import { clayCard, emberButton, focusRing, neuCard } from '@/components/landing/styles'
import type { ClaimRequest, Member } from '@/types'

export function FailureSimulator({ member, claim }: { member: Member; claim: ClaimRequest }) {
  const { lang } = useSession()
  const [open, setOpen] = useState(false)
  const [result, setResult] = useState<SimResult | null>(null)

  useEffect(() => {
    if (!open) return
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  function run(kind: SimKind) {
    setResult(simulateFailure(member, claim, kind))
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setResult(null)
          setOpen(true)
        }}
        className={cn(
          'neu inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-[14px] font-semibold text-land-ink hover:text-land-ember active:neu-inset',
          focusRing,
        )}
      >
        <FlaskConical className="h-4 w-4" aria-hidden />
        {t(lang, 'sim.open')}
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-3 sm:items-center">
          <button
            type="button"
            aria-label={t(lang, 'sim.close')}
            className="absolute inset-0 bg-land-lo/50 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="sim-title"
            className={cn(clayCard, 'relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto p-5')}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="sim-title" className="font-heading text-[18px] font-bold text-land-ink">
                  {t(lang, 'sim.title')}
                </h2>
                <p className="mt-1 text-[13px] leading-relaxed text-land-muted">{t(lang, 'sim.lead')}</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className={cn('neu flex h-9 w-9 items-center justify-center rounded-full', focusRing)}
                aria-label={t(lang, 'sim.close')}
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            </div>
            <p className="mt-2 font-mono text-[10.5px] uppercase tracking-[0.12em] text-land-saffron">{t(lang, 'sim.disc')}</p>

            {!result ? (
              <ul className="mt-4 grid gap-2">
                {SIM_OPTIONS.map((option) => (
                  <li key={option.kind}>
                    <button
                      type="button"
                      onClick={() => run(option.kind)}
                      className={cn(neuCard, 'w-full p-3.5 text-left text-[13.5px] font-semibold text-land-ink', focusRing)}
                    >
                      {t(lang, option.labelKey)}
                      <span className="mt-0.5 block font-mono text-[10px] font-normal text-land-muted">{option.ruleId}</span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-4 space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <div className={cn(neuCard, 'p-3')}>
                    <p className="font-mono text-[10px] uppercase text-land-muted">{t(lang, 'sim.before')}</p>
                    <p className="mt-1 text-[15px] font-bold text-land-ink">{overallLabel(lang, result.beforeStatus)}</p>
                  </div>
                  <div className={cn(neuCard, 'p-3')}>
                    <p className="font-mono text-[10px] uppercase text-land-muted">{t(lang, 'sim.after')}</p>
                    <p
                      className={cn(
                        'mt-1 text-[15px] font-bold',
                        result.afterStatus === 'READY' ? 'text-land-jade' : 'text-land-ember',
                      )}
                    >
                      {overallLabel(lang, result.afterStatus)}
                    </p>
                  </div>
                </div>
                <p className="text-[13.5px] leading-relaxed text-land-ink">
                  {t(lang, 'sim.affected')}{' '}
                  <span className="font-semibold">
                    {result.affectedRule} — {t(lang, `rule.${result.affectedRule}`)}
                  </span>
                </p>
                <p className="text-[13px] leading-relaxed text-land-muted">
                  {t(lang, `sim.explain.${result.kind}`)}
                </p>
                {result.changed.length > 0 && (
                  <ul className="font-mono text-[11px] text-land-muted">
                    {result.changed.map((row) => (
                      <li key={row.rule_id}>
                        {row.rule_id}: {row.from} → {row.to}
                      </li>
                    ))}
                  </ul>
                )}
                <button type="button" onClick={() => setResult(null)} className={cn(emberButton, 'mt-2')}>
                  <RotateCcw className="h-4 w-4" aria-hidden />
                  {t(lang, 'sim.restore')}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  )
}
