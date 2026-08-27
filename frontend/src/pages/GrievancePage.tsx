import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Copy, Download, RotateCcw } from 'lucide-react'
import { cn } from '@/lib/utils'
import { t } from '@/lib/i18n'
import { useSession } from '@/context/SessionContext'
import { clayCard, emberButton, focusRing, neuCard } from '@/components/landing/styles'
import { JourneyStrip } from '@/components/claim/JourneyStrip'

export function GrievancePage() {
  const { lang, member, claims, submitted, decode, eligibility, fixIssue } = useSession()
  const [copied, setCopied] = useState(false)
  const claim = claims.find((c) => c.status === 'Rejected') || claims[0]
  const remarkId = decode?.matched_remark_id || claim?.remark_id || submitted?.remark_id || 'RMK-04'
  const related = decode?.rule_ids?.length
    ? decode.rule_ids
    : eligibility?.rules.filter((r) => r.status === 'FAIL' || r.status === 'WARNING').map((r) => r.rule_id) || ['R-06']
  const issue = decode?.explanation || t(lang, `rmk.${remarkId}`)
  const tried = [
    t(lang, 'gr.tried.check'),
    fixIssue ? t(lang, 'gr.tried.fix') : t(lang, 'gr.tried.none'),
    t(lang, 'gr.tried.decoder'),
  ]
  const draft = [
    t(lang, 'gr.draft.l1'),
    '',
    `${t(lang, 'gr.field.uan')}: ${member?.masked_uan || 'XXXX XXXX ----'}`,
    `${t(lang, 'gr.field.claim')}: ${claim?.claim_id || submitted?.claim_id || 'clm-demo'}`,
    `${t(lang, 'gr.field.remark')}: ${t(lang, `rmk.${remarkId}`)}`,
    `${t(lang, 'gr.field.rules')}: ${related.join(', ')}`,
    '',
    t(lang, 'gr.draft.l2'),
    issue,
    '',
    t(lang, 'gr.draft.l3'),
    ...tried.map((line) => `- ${line}`),
    '',
    t(lang, 'gr.draft.l4'),
  ].join('\n')

  async function copy() {
    try {
      await navigator.clipboard.writeText(draft)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      setCopied(false)
    }
  }

  function download() {
    const blob = new Blob([`${t(lang, 'gr.pack.title')}\n${t(lang, 'gr.pack.disc')}\n\n${draft}`], {
      type: 'text/plain;charset=utf-8',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'pf-sahayak-grievance-pack.txt'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <JourneyStrip current="/grievance" />
      <header>
        <h1 className="display-cut font-hero text-[clamp(1.5rem,3.4vw,2rem)] font-bold text-land-ink">
          {t(lang, 'gr.title')}
        </h1>
        <p className="mt-2 text-[14.5px] leading-relaxed text-land-muted">{t(lang, 'gr.lead')}</p>
      </header>

      <section className={cn(clayCard, 'p-5')}>
        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-land-muted">{t(lang, 'gr.pack.kicker')}</p>
        <h2 className="mt-1 font-heading text-[17px] font-bold text-land-ink">{t(lang, 'gr.pack.title')}</h2>
        <p className="mt-1 font-mono text-[11px] text-land-saffron">{t(lang, 'gr.pack.disc')}</p>

        <dl className="mt-4 grid gap-2 text-[13.5px] sm:grid-cols-2">
          <div className={cn(neuCard, 'p-3')}>
            <dt className="font-mono text-[10px] uppercase text-land-muted">{t(lang, 'gr.field.uan')}</dt>
            <dd className="mt-1 font-semibold text-land-ink">{member?.masked_uan || '—'}</dd>
          </div>
          <div className={cn(neuCard, 'p-3')}>
            <dt className="font-mono text-[10px] uppercase text-land-muted">{t(lang, 'gr.field.claim')}</dt>
            <dd className="mt-1 font-semibold text-land-ink">{claim?.claim_id || submitted?.claim_id || '—'}</dd>
          </div>
          <div className={cn(neuCard, 'p-3 sm:col-span-2')}>
            <dt className="font-mono text-[10px] uppercase text-land-muted">{t(lang, 'gr.field.remark')}</dt>
            <dd className="mt-1 text-land-ink">{t(lang, `rmk.${remarkId}`)}</dd>
          </div>
        </dl>

        <h3 className="mt-4 text-[14px] font-semibold text-land-ink">{t(lang, 'gr.summary')}</h3>
        <p className="mt-1 text-[14px] leading-relaxed text-land-ink">{issue}</p>
        <p className="mt-2 text-[13px] text-land-muted">
          {t(lang, 'gr.field.rules')}: {related.join(', ')}
        </p>

        <h3 className="mt-4 text-[14px] font-semibold text-land-ink">{t(lang, 'gr.tried.title')}</h3>
        <ul className="mt-1 list-disc space-y-1 pl-5 text-[13.5px] text-land-ink">
          {tried.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>

        <h3 className="mt-4 text-[14px] font-semibold text-land-ink">{t(lang, 'gr.draft.title')}</h3>
        <pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap rounded-2xl bg-land-lo/15 p-3 font-mono text-[12px] leading-relaxed text-land-ink">
          {draft}
        </pre>

        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={() => void copy()} className={cn(emberButton, 'min-h-10 px-4 text-[13.5px]')}>
            <Copy className="h-3.5 w-3.5" aria-hidden />
            {copied ? t(lang, 'hr.copied') : t(lang, 'gr.copy')}
          </button>
          <button
            type="button"
            onClick={download}
            className={cn(
              'neu inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-[13.5px] font-semibold',
              focusRing,
            )}
          >
            <Download className="h-3.5 w-3.5" aria-hidden />
            {t(lang, 'gr.download')}
          </button>
          <Link
            to="/claims/readiness"
            className={cn(
              'neu inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-[13.5px] font-semibold',
              focusRing,
            )}
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden />
            {t(lang, 'gr.startOver')}
          </Link>
        </div>
      </section>

      <p className="text-[12.5px] text-land-muted">
        {t(lang, 'gr.extDesc')}{' '}
        <a className="font-semibold text-land-ember underline" href="https://epfigms.gov.in" target="_blank" rel="noreferrer">
          {t(lang, 'gr.extCta')}
        </a>
      </p>
      <div className="flex flex-wrap gap-2">
        <Link to="/claims/decoder" className={cn('neu inline-flex min-h-10 items-center rounded-full px-4 text-[13.5px] font-semibold', focusRing)}>
          {t(lang, 'gr.decoder')}
        </Link>
        <Link to="/claims/readiness" className={cn('neu inline-flex min-h-10 items-center rounded-full px-4 text-[13.5px] font-semibold', focusRing)}>
          {t(lang, 'gr.ready')}
        </Link>
      </div>
    </div>
  )
}
