import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { t } from '@/lib/i18n'
import { useSession } from '@/context/SessionContext'
import { Eyebrow, Reveal } from './ui'
import { clayCard, emberButton } from './styles'

export function EvaluatorSection() {
  const { lang } = useSession()
  return (
    <section
      id="evaluator"
      className="relative flex min-h-screen scroll-mt-20 flex-col justify-center overflow-hidden border-t border-land-line/60 px-5 py-20 sm:px-8"
    >
      <div className="pointer-events-none absolute inset-0 land-glow" aria-hidden />
      <div className="pointer-events-none absolute inset-0 land-grid opacity-60" aria-hidden />

      <Reveal className="relative mx-auto w-full max-w-3xl">
        <div className={cn(clayCard, 'p-2.5')}>
          <div className="rounded-[22px] border border-dashed border-land-ember/45 px-7 py-11 text-center sm:px-12 sm:py-14">
            <div className="flex justify-center">
              <Eyebrow>{t(lang, 'ld.eval.eyebrow')}</Eyebrow>
            </div>
            <h2 className="display-cut mt-6 font-hero text-[clamp(1.9rem,4.6vw,2.9rem)] font-bold leading-[1.08] tracking-[-0.012em] text-land-ink">
              {t(lang, 'ld.eval.h')}
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-[16.5px] leading-relaxed text-land-muted">{t(lang, 'ld.eval.p')}</p>
            <p className="mx-auto mt-3 max-w-xl text-[14px] leading-relaxed text-land-ink">{t(lang, 'judge.lead')}</p>
            <div className="mt-8 flex justify-center">
              <Link to="/login" className={emberButton}>
                {t(lang, 'login.submit')}
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
            <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.14em] text-land-muted">
              {t(lang, 'ld.eval.note')}
            </p>
          </div>
        </div>
      </Reveal>
    </section>
  )
}
