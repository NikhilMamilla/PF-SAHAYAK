import { Link } from 'react-router-dom'
import { ArrowDown, Check, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { t } from '@/lib/i18n'
import { useSession } from '@/context/SessionContext'
import { Eyebrow, Reveal } from './ui'
import { emberButton, outlineButton, skeuCard } from './styles'

const METRICS = [
  { value: 'ld.metric.rules.v', label: 'ld.metric.rules.k' },
  { value: 'ld.metric.ai.v', label: 'ld.metric.ai.k' },
  { value: 'ld.metric.langs.v', label: 'ld.metric.langs.k' },
  { value: 'ld.metric.steps.v', label: 'ld.metric.steps.k' },
] as const

const CHECK_ROWS = [
  { label: 'ld.hero.card.r1', status: 'ld.hero.card.r1s', ok: true },
  { label: 'ld.hero.card.r2', status: 'ld.hero.card.r2s', ok: false },
  { label: 'ld.hero.card.r3', status: 'ld.hero.card.r3s', ok: true },
] as const

export function HeroSection() {
  const { lang } = useSession()
  const words = t(lang, 'home.tagline').split(/\s+/).filter(Boolean)

  return (
    <section className="relative flex min-h-screen flex-col justify-center overflow-hidden px-5 pb-14 pt-28 sm:px-8 sm:pt-32">
      <div className="pointer-events-none absolute inset-0 land-glow" aria-hidden />
      <div className="pointer-events-none absolute inset-0 land-grid opacity-70" aria-hidden />

      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
        <div>
          <Reveal>
            <Eyebrow>{t(lang, 'land.eyebrow')}</Eyebrow>
          </Reveal>

          <Reveal delay={70}>
            <h1 className="display-cut mt-6 flex flex-wrap gap-x-4 gap-y-1 font-hero text-[clamp(2.4rem,6.2vw,4.2rem)] font-bold leading-[1.02] tracking-[-0.015em] text-land-ink">
              {words.map((word, i) => (
                <span key={`${word}-${i}`} className={i === words.length - 1 ? 'text-land-ember' : undefined}>
                  {word}
                </span>
              ))}
            </h1>
          </Reveal>

          <Reveal delay={140}>
            <p className="mt-5 font-heading text-[clamp(1.15rem,2.4vw,1.45rem)] font-bold leading-snug text-land-ember">
              {t(lang, 'land.prevent')}
            </p>
            <p className="mt-3 max-w-xl text-[18px] leading-relaxed text-land-muted">{t(lang, 'land.sub')}</p>
          </Reveal>

          <Reveal delay={210}>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/login" className={emberButton}>
                {t(lang, 'login.submit')}
              </Link>
              <a href="#how-it-works" className={outlineButton}>
                {t(lang, 'land.seeHow')}
                <ArrowDown className="h-4 w-4" aria-hidden />
              </a>
            </div>
          </Reveal>

          <Reveal delay={280}>
            <p className="mt-7 font-mono text-[11.5px] uppercase tracking-[0.14em] text-land-muted">
              {t(lang, 'land.trust')}
            </p>
          </Reveal>
        </div>

        <Reveal delay={200}>
          <div className={cn(skeuCard, 'p-6 sm:p-7 lg:rotate-[0.7deg]')}>
            <div className="flex items-start justify-between gap-4">
              <p className="font-heading text-[15px] font-bold leading-snug text-land-ink">{t(lang, 'ld.hero.card.title')}</p>
              <span className="neu shrink-0 rounded-full px-3 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.12em] text-land-saffron">
                {t(lang, 'ld.hero.card.badge')}
              </span>
            </div>

            <ul className="mt-6 space-y-2.5">
              {CHECK_ROWS.map((row) => (
                <li key={row.label} className="neu-inset flex items-center gap-3 rounded-2xl px-4 py-3">
                  <span
                    className={cn(
                      'flex h-6 w-6 shrink-0 items-center justify-center rounded-full',
                      row.ok ? 'bg-land-jade/15 text-land-jade' : 'bg-land-ember/15 text-land-ember',
                    )}
                  >
                    {row.ok ? <Check className="h-3.5 w-3.5" aria-hidden /> : <X className="h-3.5 w-3.5" aria-hidden />}
                  </span>
                  <span className="text-[14.5px] leading-snug text-land-ink">{t(lang, row.label)}</span>
                  <span
                    className={cn(
                      'ml-auto shrink-0 font-mono text-[11px] uppercase tracking-wider',
                      row.ok ? 'text-land-jade' : 'text-land-ember',
                    )}
                  >
                    {t(lang, row.status)}
                  </span>
                </li>
              ))}
            </ul>

            <p className="mt-5 border-l-2 border-land-ember pl-4 font-ai text-[15.5px] leading-relaxed text-land-ink">
              {t(lang, 'ld.hero.card.note')}
            </p>
            <p className="mt-5 font-mono text-[10.5px] uppercase tracking-[0.14em] text-land-muted">
              {t(lang, 'ld.hero.card.cap')}
            </p>
          </div>
        </Reveal>
      </div>

      <Reveal delay={120} className="relative mx-auto mt-12 w-full max-w-6xl">
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {METRICS.map((metric) => (
            <div key={metric.label} className="clay rounded-3xl px-5 py-5">
              <dt className="display-cut font-hero text-[2rem] font-bold leading-none text-land-ink">{t(lang, metric.value)}</dt>
              <dd className="mt-2 text-[13px] leading-snug text-land-muted">{t(lang, metric.label)}</dd>
            </div>
          ))}
        </dl>
      </Reveal>
    </section>
  )
}
