import { ArrowRight } from 'lucide-react'
import { t } from '@/lib/i18n'
import { useSession } from '@/context/SessionContext'
import { clayCard, glassCard, neuCard, sectionShell } from './styles'
import { Reveal, SectionHead } from './ui'
import { cn } from '@/lib/utils'

const FIX = ['Go to Profile/KYC', 'Check which field shows Not Verified', 'Update it and simulate verification']

export function CompareSection() {
  const { lang } = useSession()
  return (
    <section id="compare" className={sectionShell}>
      <div className="mx-auto w-full max-w-6xl">
        <Reveal>
          <SectionHead
            eyebrow={t(lang, 'ld.compare.eyebrow')}
            title={t(lang, 'ld.compare.h')}
            lead={t(lang, 'ld.compare.lead')}
          />
        </Reveal>

        <div className="mt-10 grid gap-4 lg:grid-cols-2">
          <Reveal className={cn(neuCard, 'p-5')}>
            <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-land-muted">
              {t(lang, 'ld.compare.old')}
            </p>
            <div className="mt-4 rounded-md border border-land-line bg-land-bg px-4 py-5 font-mono text-[13px] leading-relaxed text-land-ink">
              <p>Status: REJECTED</p>
              <p className="mt-1">Remark: KYC not verified</p>
            </div>
            <p className="mt-3 text-[12.5px] leading-snug text-land-muted">{t(lang, 'ld.compare.oldNote')}</p>
          </Reveal>

          <Reveal delay={80} className={cn(clayCard, 'p-5')}>
            <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-land-jade">
              {t(lang, 'ld.compare.new')}
            </p>
            <p className="mt-4 font-ai text-[16px] leading-relaxed text-land-ink">{t(lang, 'ld.compare.explain')}</p>
            <ol className="mt-4 space-y-1.5 text-[13.5px] text-land-ink">
              {FIX.map((step, i) => (
                <li key={step} className="flex gap-2">
                  <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-land-ember" aria-hidden />
                  {t(lang, `ld.compare.s${i + 1}`)}
                </li>
              ))}
            </ol>
            <p className="mt-4 font-mono text-[10.5px] uppercase tracking-[0.14em] text-land-muted">RMK-01</p>
          </Reveal>
        </div>

        <p className={cn(glassCard, 'mt-5 px-4 py-3 text-[12.5px] leading-relaxed text-land-muted')}>
          {t(lang, 'ld.compare.disc')}
        </p>
      </div>
    </section>
  )
}
