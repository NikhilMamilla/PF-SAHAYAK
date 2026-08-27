import { Link } from 'react-router-dom'
import { ArrowRight, ClipboardCheck, ScanSearch } from 'lucide-react'
import { cn } from '@/lib/utils'
import { t } from '@/lib/i18n'
import { useSession } from '@/context/SessionContext'
import { Reveal, SectionHead, StatusDot } from './ui'
import { clayCard, focusRing, sectionShell } from './styles'

export function CapabilitiesSection() {
  const { lang } = useSession()

  return (
    <section id="capabilities" className={sectionShell}>
      <div className="mx-auto w-full max-w-6xl">
        <Reveal>
          <SectionHead eyebrow={t(lang, 'ld.cap.eyebrow')} title={t(lang, 'ld.cap.h')} />
        </Reveal>

        <div className="mt-10 grid items-stretch gap-5 md:grid-cols-2">
          <Reveal delay={90} className="h-full">
            <article className={cn(clayCard, 'flex h-full flex-col p-7 sm:p-8')}>
              <span className="skeu-ember flex h-12 w-12 items-center justify-center rounded-2xl text-land-bg">
                <ClipboardCheck className="h-5 w-5" aria-hidden />
              </span>
              <p className="mt-6 font-mono text-[10.5px] uppercase tracking-[0.16em] text-land-ember">
                {t(lang, 'ld.cap.c1.tag')}
              </p>
              <h3 className="mt-3 font-heading text-[23px] font-bold leading-snug text-land-ink">
                {t(lang, 'ld.cap.c1.t')}
              </h3>
              <p className="mt-4 text-[15.5px] leading-relaxed text-land-muted">{t(lang, 'ld.cap.c1.d')}</p>

              <div className="mt-6 flex flex-wrap gap-2">
                {(
                  [
                    { key: 'status.ready', tone: 'pass' },
                    { key: 'status.needsAttention', tone: 'warn' },
                    { key: 'status.notReady', tone: 'fail' },
                  ] as const
                ).map((chip) => (
                  <span
                    key={chip.key}
                    className="neu inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-[12.5px] font-medium text-land-ink"
                  >
                    <StatusDot tone={chip.tone} />
                    {t(lang, chip.key)}
                  </span>
                ))}
              </div>

              <Link
                to="/login"
                className={cn(
                  'group mt-auto inline-flex items-center gap-2 self-start rounded-full pt-7 text-[15px] font-semibold text-land-ember',
                  focusRing,
                )}
              >
                {t(lang, 'ld.cap.c1.cta')}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
              </Link>
            </article>
          </Reveal>

          <Reveal delay={150} className="h-full">
            <article className={cn(clayCard, 'flex h-full flex-col p-7 sm:p-8')}>
              <span className="neu flex h-12 w-12 items-center justify-center rounded-2xl text-land-jade">
                <ScanSearch className="h-5 w-5" aria-hidden />
              </span>
              <p className="mt-6 font-mono text-[10.5px] uppercase tracking-[0.16em] text-land-jade">
                {t(lang, 'ld.cap.c2.tag')}
              </p>
              <h3 className="mt-3 font-heading text-[23px] font-bold leading-snug text-land-ink">
                {t(lang, 'ld.cap.c2.t')}
              </h3>
              <p className="mt-4 text-[15.5px] leading-relaxed text-land-muted">{t(lang, 'ld.cap.c2.d')}</p>

              <div className="neu-inset mt-6 rounded-2xl p-4">
                <p className="font-mono text-[11.5px] text-land-muted">
                  RMK-03 · <span className="text-land-ink">{t(lang, 'rmk.RMK-03')}</span>
                </p>
                <p className="mt-3 flex gap-2 font-ai text-[15px] leading-relaxed text-land-ink">
                  <ArrowRight className="mt-1 h-3.5 w-3.5 shrink-0 text-land-jade" aria-hidden />
                  {t(lang, 'ld.problem.l2')}
                </p>
              </div>

              <Link
                to="/login"
                className={cn(
                  'group mt-auto inline-flex items-center gap-2 self-start rounded-full pt-7 text-[15px] font-semibold text-land-jade',
                  focusRing,
                )}
              >
                {t(lang, 'ld.cap.c2.cta')}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
              </Link>
            </article>
          </Reveal>
        </div>

        <Reveal delay={200}>
          <p className="mt-7 text-[13.5px] leading-relaxed text-land-muted">{t(lang, 'ld.cap.note')}</p>
        </Reveal>
      </div>
    </section>
  )
}
