import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Copy, Download, FileStack, Printer } from 'lucide-react'
import { cn } from '@/lib/utils'
import { FIX_STEPS, t, tf } from '@/lib/i18n'
import { useSession } from '@/context/SessionContext'
import { clayCard, emberButton, focusRing, neuCard } from '@/components/landing/styles'
import { EmployerDraft } from '@/components/claim/EmployerDraft'
import type { RuleResult } from '@/types'

const NEED: Record<string, string[]> = {
  'R-01': ['doc.need.aadhaar', 'doc.need.uan'],
  'R-02': ['doc.need.pan'],
  'R-03': ['doc.need.bank', 'doc.need.ifsc'],
  'R-04': ['doc.need.wait'],
  'R-05': ['doc.need.amount'],
  'R-06': ['doc.need.hr'],
  'R-11': ['doc.need.prior'],
}

function packText(
  lang: 'en' | 'hi',
  issues: RuleResult[],
  explanations: Record<string, string>,
  name: string,
) {
  const blocks = issues.map((rule) => {
    const steps = FIX_STEPS[lang][rule.rule_id] || FIX_STEPS[lang].GENERIC
    const needs = NEED[rule.rule_id] || ['doc.need.generic']
    return [
      `${t(lang, 'pack.problem')} — ${t(lang, `rule.${rule.rule_id}`)} (${rule.rule_id}, ${rule.status})`,
      explanations[rule.rule_id] || rule.label,
      '',
      t(lang, 'pack.why'),
      tf(lang, 'pack.whyBody', { rule: rule.rule_id }),
      '',
      t(lang, 'pack.do'),
      ...steps.map((s, i) => `${i + 1}. ${s}`),
      '',
      t(lang, 'pack.need'),
      ...needs.map((k) => `- ${t(lang, k)}`),
    ].join('\n')
  })
  return [
    t(lang, 'pack.title'),
    t(lang, 'pack.disc'),
    '',
    `${t(lang, 'pack.for')}: ${name}`,
    '',
    ...blocks,
    '',
    t(lang, 'pack.recheck'),
    t(lang, 'pack.remain'),
  ].join('\n')
}

export function ResolutionPack({
  issues,
  explanations,
  showHr,
}: {
  issues: RuleResult[]
  explanations: Record<string, string>
  showHr?: boolean
}) {
  const { lang, member } = useSession()
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const focus = issues.filter((r) => r.status === 'FAIL' || r.status === 'WARNING')
  if (focus.length === 0) return null

  const text = packText(lang, focus, explanations, member?.display_name || '—')

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      setCopied(false)
    }
  }

  function download() {
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'pf-sahayak-resolution-pack.txt'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={cn(
          'neu inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-[14px] font-semibold text-land-ink hover:text-land-ember active:neu-inset',
          focusRing,
        )}
      >
        <FileStack className="h-4 w-4" aria-hidden />
        {t(lang, 'pack.open')}
      </button>
      {open && (
        <article className={cn(clayCard, 'mt-3 space-y-4 p-5 print:border print:shadow-none')}>
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-land-saffron">{t(lang, 'pack.disc')}</p>
          {focus.map((rule) => (
            <section key={rule.rule_id} className={cn(neuCard, 'p-4')}>
              <h3 className="font-heading text-[15px] font-bold text-land-ink">
                1. {t(lang, 'pack.problem')} — {t(lang, `rule.${rule.rule_id}`)}
              </h3>
              <p className="mt-2 text-[14px] leading-relaxed text-land-ink">
                {explanations[rule.rule_id] || rule.label}
              </p>
              <h4 className="mt-3 text-[13px] font-semibold text-land-ink">2. {t(lang, 'pack.why')}</h4>
              <p className="mt-1 text-[13.5px] text-land-muted">
                {tf(lang, 'pack.whyBody', { rule: `${rule.rule_id} (${rule.status})` })}
              </p>
              <h4 className="mt-3 text-[13px] font-semibold text-land-ink">3. {t(lang, 'pack.do')}</h4>
              <ol className="mt-1 list-decimal space-y-1 pl-5 text-[13.5px] text-land-ink">
                {(FIX_STEPS[lang][rule.rule_id] || FIX_STEPS[lang].GENERIC).map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
              <h4 className="mt-3 text-[13px] font-semibold text-land-ink">4. {t(lang, 'pack.need')}</h4>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-[13.5px] text-land-ink">
                {(NEED[rule.rule_id] || ['doc.need.generic']).map((key) => (
                  <li key={key}>{t(lang, key)}</li>
                ))}
              </ul>
            </section>
          ))}
          {showHr && (
            <div>
              <p className="text-[13.5px] text-land-muted">5. {t(lang, 'pack.hr')}</p>
              <div className="mt-2">
                <EmployerDraft
                  situation={`${member?.display_name || 'Member'}; ${focus
                    .filter((r) => r.rule_id === 'R-06')
                    .map((r) => explanations[r.rule_id] || r.label)
                    .join(' ')}`}
                />
              </div>
            </div>
          )}
          <p className="text-[13.5px] leading-relaxed text-land-ink">6. {t(lang, 'pack.recheck')}</p>
          <p className="text-[13.5px] leading-relaxed text-land-ink">7. {t(lang, 'pack.remain')}</p>
          <div className="flex flex-wrap gap-2 print:hidden">
            <button type="button" onClick={() => void copy()} className={cn('neu min-h-10 rounded-full px-4 text-[13px] font-semibold', focusRing)}>
              <Copy className="mr-1.5 inline h-3.5 w-3.5" aria-hidden />
              {copied ? t(lang, 'hr.copied') : t(lang, 'hr.copy')}
            </button>
            <button type="button" onClick={download} className={cn('neu min-h-10 rounded-full px-4 text-[13px] font-semibold', focusRing)}>
              <Download className="mr-1.5 inline h-3.5 w-3.5" aria-hidden />
              {t(lang, 'pack.download')}
            </button>
            <button type="button" onClick={() => window.print()} className={cn('neu min-h-10 rounded-full px-4 text-[13px] font-semibold', focusRing)}>
              <Printer className="mr-1.5 inline h-3.5 w-3.5" aria-hidden />
              {t(lang, 'pack.print')}
            </button>
            <Link to="/grievance" className={cn(emberButton, 'min-h-10 px-4 text-[13px]')}>
              {t(lang, 'pack.grievance')}
            </Link>
          </div>
        </article>
      )}
    </div>
  )
}
