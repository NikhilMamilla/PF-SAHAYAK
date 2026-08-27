import { useState } from 'react'
import { FileText, Upload } from 'lucide-react'
import { cn } from '@/lib/utils'
import { t } from '@/lib/i18n'
import { useSession } from '@/context/SessionContext'
import { evaluateDocument, type DocKind } from '@/lib/documentReadiness'
import { clayCard, emberButton, focusRing, neuCard } from '@/components/landing/styles'
import { JourneyStrip } from '@/components/claim/JourneyStrip'

const KINDS: DocKind[] = ['aadhaar', 'pan', 'bank', 'supporting']

export function DocumentReadinessPage() {
  const { lang, member } = useSession()
  const [kind, setKind] = useState<DocKind>('aadhaar')
  const [fileMeta, setFileMeta] = useState<{ name: string; size: number; type: string } | null>(null)
  const [ran, setRan] = useState(false)
  const result = ran ? evaluateDocument(kind, fileMeta) : null

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <JourneyStrip current="/claims/documents" />
      <header>
        <h1 className="display-cut font-hero text-[clamp(1.5rem,3.4vw,2rem)] font-bold text-land-ink">
          {t(lang, 'doc.title')}
        </h1>
        <p className="mt-2 max-w-2xl text-[14.5px] leading-relaxed text-land-muted">{t(lang, 'doc.lead')}</p>
        <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.12em] text-land-saffron">{t(lang, 'doc.disc')}</p>
      </header>

      <section className={cn(clayCard, 'p-5')}>
        <p className="text-[13px] font-semibold text-land-ink">{t(lang, 'doc.pick')}</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {KINDS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => {
                setKind(item)
                setRan(false)
              }}
              aria-pressed={kind === item}
              className={cn(
                'rounded-2xl px-4 py-3 text-left text-[13.5px] font-semibold',
                kind === item ? 'skeu-ember text-land-bg' : 'neu text-land-ink',
                focusRing,
              )}
            >
              {t(lang, `doc.kind.${item}`)}
            </button>
          ))}
        </div>

        <label className="mt-4 flex cursor-pointer items-center gap-2 text-[13px] text-land-muted">
          <Upload className="h-4 w-4" aria-hidden />
          {t(lang, 'doc.upload')}
          <input
            type="file"
            accept="image/*,.pdf"
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0]
              setFileMeta(file ? { name: file.name, size: file.size, type: file.type } : null)
              setRan(false)
            }}
          />
        </label>
        {fileMeta && <p className="mt-1 font-mono text-[11px] text-land-muted">{fileMeta.name}</p>}
        <p className="mt-2 text-[12px] text-land-muted">{t(lang, 'doc.demoHint')}</p>

        <button
          type="button"
          onClick={() => setRan(true)}
          className={cn(emberButton, 'mt-4')}
        >
          <FileText className="h-4 w-4" aria-hidden />
          {t(lang, 'doc.run')}
        </button>
      </section>

      {result && (
        <section className={cn(neuCard, 'p-5')}>
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-land-muted">{t(lang, 'doc.score')}</p>
          <p className="mt-1 font-hero text-[2rem] font-bold text-land-ink">
            {result.score} <span className="text-[16px] text-land-muted">/ {result.max}</span>
          </p>
          <ul className="mt-4 space-y-2">
            {result.checks.map((check) => (
              <li key={check.id} className="flex gap-2 text-[14px] text-land-ink">
                <span aria-hidden>{check.ok ? '✓' : '⚠'}</span>
                {t(lang, check.key)}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[12.5px] leading-relaxed text-land-muted">{t(lang, 'doc.disc')}</p>
          {member && (
            <p className="mt-2 text-[12px] text-land-muted">
              {t(lang, 'doc.persona')}: {member.display_name}
            </p>
          )}
        </section>
      )}
    </div>
  )
}
