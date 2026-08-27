import { ArrowDown, Check, Sparkles, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { t } from '@/lib/i18n'
import { useSession } from '@/context/SessionContext'
import { Reveal, SectionHead } from './ui'
import { clayCard, glassCard, sectionShell } from './styles'

const FLOW = [
  { title: 'ld.why.f1', sub: 'ld.why.f1s' },
  { title: 'ld.why.f2', sub: 'ld.why.f2s' },
  { title: 'ld.why.f3', sub: 'ld.why.f3s' },
] as const

const DOES = ['ld.why.d1', 'ld.why.d2', 'ld.why.d3'] as const
const NEVER = ['ld.why.n1', 'ld.why.n2', 'ld.why.n3'] as const

export function WhyAiSection() {
  const { lang } = useSession()
  return (
    <section id="why-ai" className={sectionShell}>
      <div className="mx-auto w-full max-w-6xl">
        <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr] lg:items-stretch">
          <Reveal className="h-full">
            <div className="flex h-full flex-col">
              <SectionHead eyebrow={t(lang, 'ld.why.eyebrow')} title={t(lang, 'ld.why.h')} />
              <div className={cn(glassCard, 'mt-6 flex flex-1 items-center p-6 sm:p-8')}>
                <p className="font-ai text-[17.5px] leading-[1.62] text-land-ink">{t(lang, 'ld.why.p')}</p>
              </div>
            </div>
          </Reveal>

          <Reveal delay={90} className="h-full">
            <div className="flex h-full flex-col justify-center gap-2">
              {FLOW.map((box, i) => (
                <div key={box.title} className="flex flex-col items-stretch">
                  {i > 0 && (
                    <span className="flex h-7 items-center justify-center">
                      <ArrowDown className="h-4 w-4 text-land-ember" aria-hidden />
                    </span>
                  )}
                  <div className="neu flex items-center gap-4 rounded-2xl px-5 py-4">
                    <span className="skeu-ember flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-mono text-[12px] font-semibold text-land-bg">
                      {i + 1}
                    </span>
                    <span>
                      <span className="block font-ai text-[15.5px] font-semibold text-land-ink">{t(lang, box.title)}</span>
                      <span className="mt-0.5 block font-mono text-[10.5px] uppercase tracking-[0.12em] text-land-muted">
                        {t(lang, box.sub)}
                      </span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <Reveal delay={140} className="h-full">
            <div className={cn(clayCard, 'flex h-full flex-col p-6 sm:p-7')}>
              <h3 className="flex items-center gap-2 font-heading text-[16px] font-bold text-land-jade">
                <Sparkles className="h-4 w-4" aria-hidden />
                {t(lang, 'ld.why.doesT')}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {DOES.map((item) => (
                  <li key={item} className="flex gap-3 text-[15px] leading-relaxed text-land-ink">
                    <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-land-jade" aria-hidden />
                    {t(lang, item)}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          <Reveal delay={190} className="h-full">
            <div className={cn(clayCard, 'flex h-full flex-col p-6 sm:p-7')}>
              <h3 className="flex items-center gap-2 font-heading text-[16px] font-bold text-land-ember">
                <X className="h-4 w-4" aria-hidden />
                {t(lang, 'ld.why.neverT')}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {NEVER.map((item) => (
                  <li key={item} className="flex gap-3 text-[15px] leading-relaxed text-land-muted">
                    <X className="mt-1 h-3.5 w-3.5 shrink-0 text-land-ember" aria-hidden />
                    {t(lang, item)}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
