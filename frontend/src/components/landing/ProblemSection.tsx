import { Quote } from 'lucide-react'
import { cn } from '@/lib/utils'
import { t } from '@/lib/i18n'
import { useSession } from '@/context/SessionContext'
import { Reveal, SectionHead, StatusDot } from './ui'
import { clayCard, sectionShell } from './styles'

const REASONS = ['ld.problem.l1', 'ld.problem.l2', 'ld.problem.l3', 'ld.problem.l4', 'ld.problem.l5', 'ld.problem.l6'] as const
const MOMENTS = ['ld.problem.w1', 'ld.problem.w2', 'ld.problem.w3'] as const

export function ProblemSection() {
  const { lang } = useSession()
  return (
    <section id="problem" className={sectionShell}>
      <div className="mx-auto w-full max-w-6xl">
        <Reveal>
          <SectionHead
            eyebrow={t(lang, 'ld.problem.eyebrow')}
            title={t(lang, 'ld.problem.h')}
            lead={t(lang, 'ld.problem.p1')}
          />
        </Reveal>

        <div className="mt-10 grid items-stretch gap-5 lg:grid-cols-2">
          <Reveal delay={90} className="h-full">
            <div className={cn(clayCard, 'flex h-full flex-col p-7 sm:p-8')}>
              <p className="text-[17px] leading-relaxed text-land-ink">{t(lang, 'ld.problem.p2')}</p>

              <div className="mt-8 flex flex-1 flex-col">
                <h3 className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-land-muted">
                  {t(lang, 'ld.problem.whenT')}
                </h3>
                <ul className="mt-3 flex flex-1 flex-col gap-2.5">
                  {MOMENTS.map((moment) => (
                    <li key={moment} className="neu flex flex-1 items-center gap-3.5 rounded-2xl px-4 py-3">
                      <StatusDot tone="fail" />
                      <span className="text-[14.5px] leading-snug text-land-ink">{t(lang, moment)}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <figure className="neu-inset mt-8 rounded-3xl p-6">
                <Quote className="h-5 w-5 text-land-ember" aria-hidden />
                <blockquote className="mt-3 font-heading text-[18px] font-semibold leading-snug text-land-ink">
                  {t(lang, 'ld.problem.quote')}
                </blockquote>
                <figcaption className="mt-4 font-mono text-[10.5px] uppercase tracking-[0.14em] text-land-muted">
                  {t(lang, 'ld.problem.quoteCap')}
                </figcaption>
              </figure>
            </div>
          </Reveal>

          <Reveal delay={150} className="h-full">
            <div className={cn(clayCard, 'flex h-full flex-col p-7 sm:p-8')}>
              <h3 className="font-heading text-[18px] font-bold text-land-ink">{t(lang, 'ld.problem.listTitle')}</h3>

              <ol className="mt-5 flex flex-1 flex-col gap-2.5">
                {REASONS.map((reason, i) => (
                  <li key={reason} className="neu flex flex-1 items-center gap-4 rounded-2xl px-4 py-3">
                    <span className="font-mono text-[12px] tabular-nums text-land-ember">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="text-[14.5px] leading-snug text-land-ink">{t(lang, reason)}</span>
                  </li>
                ))}
              </ol>

              <p className="mt-6 text-[13px] leading-relaxed text-land-muted">{t(lang, 'ld.problem.listNote')}</p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
