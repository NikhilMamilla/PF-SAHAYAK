import { Link } from 'react-router-dom'
import { ArrowUpRight, Check, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { t } from '@/lib/i18n'
import { useSession } from '@/context/SessionContext'
import { Reveal, SectionHead } from './ui'
import { focusRing, sectionShell, skeuCard } from './styles'

const ROWS = [
  ['land.real.r1k', 'land.real.r1v'],
  ['land.real.r2k', 'land.real.r2v'],
  ['land.real.r3k', 'land.real.r3v'],
  ['ld.real.r4k', 'ld.real.r4v'],
  ['ld.real.r5k', 'ld.real.r5v'],
] as const

export function TransparencySection() {
  const { lang } = useSession()
  return (
    <section id="transparency" className={sectionShell}>
      <div className="mx-auto w-full max-w-6xl">
        <Reveal>
          <SectionHead
            eyebrow={t(lang, 'ld.real.eyebrow')}
            title={t(lang, 'ld.real.h')}
            lead={t(lang, 'ld.real.lead')}
            tone="jade"
          />
        </Reveal>

        <Reveal delay={80}>
          <div className="mt-9 grid gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
            <p className="neu-inset flex items-center gap-2.5 rounded-full px-5 py-3 font-heading text-[13px] font-bold uppercase tracking-[0.12em] text-land-jade">
              <Check className="h-4 w-4" aria-hidden />
              {t(lang, 'land.real.col1')}
            </p>
            <span className="hidden w-10 text-center font-mono text-[13px] text-land-muted sm:block" aria-hidden>
              ⇄
            </span>
            <p className="neu-inset flex items-center gap-2.5 rounded-full px-5 py-3 font-heading text-[13px] font-bold uppercase tracking-[0.12em] text-land-ember">
              <X className="h-4 w-4" aria-hidden />
              {t(lang, 'land.real.col2')}
            </p>
          </div>
        </Reveal>

        <ul className="mt-3 space-y-3">
          {ROWS.map(([real, fake], i) => (
            <li key={real}>
              <Reveal
                delay={110 + i * 60}
                className={cn(skeuCard, 'grid items-center gap-0 sm:grid-cols-[1fr_auto_1fr]')}
              >
                <p className="flex items-start gap-3 px-6 py-5 text-[15.5px] leading-relaxed text-land-ink">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-land-jade" aria-hidden />
                  {t(lang, real)}
                </p>
                <span
                  className="mx-auto hidden h-10 w-10 shrink-0 items-center justify-center rounded-full font-mono text-[12px] text-land-muted sm:flex neu"
                  aria-hidden
                >
                  ⇄
                </span>
                <p className="flex items-start gap-3 border-t border-land-line/50 px-6 py-5 text-[15.5px] leading-relaxed text-land-muted sm:border-t-0">
                  <X className="mt-1 h-4 w-4 shrink-0 text-land-ember" aria-hidden />
                  {t(lang, fake)}
                </p>
              </Reveal>
            </li>
          ))}
        </ul>

        <Reveal delay={200}>
          <Link
            to="/about#sources"
            className={cn(
              'neu group mt-7 inline-flex items-center gap-2 rounded-full px-5 py-3 text-[14.5px] font-semibold text-land-ink transition-colors hover:text-land-ember active:neu-inset',
              focusRing,
            )}
          >
            {t(lang, 'ld.real.cta')}
            <ArrowUpRight
              className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden
            />
          </Link>
        </Reveal>
      </div>
    </section>
  )
}
