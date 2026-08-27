import { Info, Quote } from 'lucide-react'
import { cn } from '@/lib/utils'
import { t } from '@/lib/i18n'
import { useSession } from '@/context/SessionContext'
import { Reveal, SectionHead } from './ui'
import { glassCard, sectionShell } from './styles'

const VOICES = [
  { quote: 'ld.voices.q1', name: 'ld.voices.n1', role: 'ld.voices.r1', lift: false },
  { quote: 'ld.voices.q2', name: 'ld.voices.n2', role: 'ld.voices.r2', lift: true },
  { quote: 'ld.voices.q3', name: 'ld.voices.n3', role: 'ld.voices.r3', lift: false },
] as const

export function VoicesSection() {
  const { lang } = useSession()
  return (
    <section id="voices" className={sectionShell}>
      <div className="pointer-events-none absolute inset-0 land-glow opacity-60" aria-hidden />

      <div className="relative mx-auto w-full max-w-6xl">
        <Reveal>
          <SectionHead eyebrow={t(lang, 'ld.voices.eyebrow')} title={t(lang, 'ld.voices.h')} tone="jade" center />
        </Reveal>

        <Reveal delay={70}>
          <p
            role="note"
            className="neu-inset mx-auto mt-7 flex max-w-2xl gap-3 rounded-2xl px-5 py-4 text-[13.5px] leading-relaxed text-land-muted"
          >
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-land-saffron" aria-hidden />
            {t(lang, 'ld.voices.disc')}
          </p>
        </Reveal>

        <div className="mt-10 grid items-start gap-5 lg:grid-cols-3">
          {VOICES.map((voice, i) => {
            const name = t(lang, voice.name)
            const initial = Array.from(name)[0] ?? '·'
            return (
              <Reveal key={voice.quote} delay={110 + i * 80} className={cn('h-full', voice.lift && 'lg:-translate-y-6')}>
                <figure className={cn(glassCard, 'flex h-full flex-col p-7')}>
                  <Quote className="h-6 w-6 text-land-ember/70" aria-hidden />
                  <blockquote className="mt-4 flex-1 text-[16px] leading-relaxed text-land-ink">
                    {t(lang, voice.quote)}
                  </blockquote>
                  <figcaption className="mt-7 flex items-center gap-3.5">
                    <span className="neu flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-heading text-[16px] font-bold text-land-ember">
                      {initial}
                    </span>
                    <span>
                      <span className="block font-heading text-[15px] font-bold text-land-ink">{name}</span>
                      <span className="mt-0.5 block font-mono text-[10px] uppercase tracking-[0.14em] text-land-muted">
                        {t(lang, voice.role)}
                      </span>
                    </span>
                  </figcaption>
                </figure>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
