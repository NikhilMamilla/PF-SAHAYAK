import { useRef, useState, type KeyboardEvent } from 'react'
import { ArrowRight, Languages, MessageSquare, Scale, Wrench } from 'lucide-react'
import { cn } from '@/lib/utils'
import { t } from '@/lib/i18n'
import { useSession } from '@/context/SessionContext'
import { Reveal, SectionHead } from './ui'
import { clayCard, focusRing, sectionShell } from './styles'

const STEPS = [
  { icon: MessageSquare, title: 'ld.how.s1.t', body: 'ld.how.s1.d', by: 'ld.how.s1.by' },
  { icon: Scale, title: 'ld.how.s2.t', body: 'ld.how.s2.d', by: 'ld.how.s2.by' },
  { icon: Languages, title: 'ld.how.s3.t', body: 'ld.how.s3.d', by: 'ld.how.s3.by' },
  { icon: Wrench, title: 'ld.how.s4.t', body: 'ld.how.s4.d', by: 'ld.how.s4.by' },
] as const

export function StepsSection() {
  const { lang } = useSession()
  const [active, setActive] = useState(0)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])

  function focusStep(index: number) {
    const next = (index + STEPS.length) % STEPS.length
    setActive(next)
    tabs.current[next]?.focus()
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      event.preventDefault()
      focusStep(active + 1)
    }
    if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      event.preventDefault()
      focusStep(active - 1)
    }
  }

  const step = STEPS[active]
  const StepIcon = step.icon

  return (
    <section id="how-it-works" className={sectionShell}>
      <div className="mx-auto w-full max-w-6xl">
        <Reveal>
          <SectionHead eyebrow={t(lang, 'ld.how.eyebrow')} title={t(lang, 'ld.how.h')} lead={t(lang, 'ld.how.lead')} />
        </Reveal>

        <Reveal delay={90}>
          <div className="mt-10 grid items-stretch gap-5 lg:grid-cols-[20rem_1fr]">
            <div
              role="tablist"
              aria-orientation="vertical"
              aria-label={t(lang, 'ld.how.eyebrow')}
              onKeyDown={onKeyDown}
              className="flex gap-2.5 overflow-x-auto pb-1 lg:h-full lg:flex-col lg:overflow-visible lg:pb-0"
            >
              {STEPS.map((item, i) => {
                const selected = i === active
                return (
                  <button
                    key={item.title}
                    ref={(node) => {
                      tabs.current[i] = node
                    }}
                    type="button"
                    role="tab"
                    id={`step-tab-${i}`}
                    aria-selected={selected}
                    aria-controls="step-panel"
                    tabIndex={selected ? 0 : -1}
                    onClick={() => setActive(i)}
                    className={cn(
                      'flex min-w-[15rem] items-center gap-4 rounded-2xl px-5 py-4 text-left lg:min-w-0 lg:flex-1',
                      focusRing,
                      selected ? 'skeu-ember text-land-bg' : 'neu text-land-ink hover:text-land-ember',
                    )}
                  >
                    <span
                      className={cn(
                        'font-mono text-[12px] font-semibold tabular-nums',
                        selected ? 'text-land-bg/80' : 'text-land-ember',
                      )}
                    >
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[14.5px] font-semibold leading-snug">{t(lang, item.title)}</span>
                      <span
                        className={cn(
                          'mt-1 block font-mono text-[10px] uppercase tracking-[0.12em]',
                          selected ? 'text-land-bg/70' : 'text-land-muted',
                        )}
                      >
                        {t(lang, item.by)}
                      </span>
                    </span>
                  </button>
                )
              })}
            </div>

            <div
              role="tabpanel"
              id="step-panel"
              aria-labelledby={`step-tab-${active}`}
              className={cn(clayCard, 'flex flex-col p-7 sm:p-9')}
            >
              <div className="flex items-center gap-4">
                <span className="neu flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-land-ember">
                  <StepIcon className="h-5 w-5" aria-hidden />
                </span>
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-land-muted">
                  {t(lang, 'ld.how.step')} {String(active + 1).padStart(2, '0')} / {STEPS.length}
                </p>
              </div>

              <h3 className="mt-6 font-heading text-[clamp(1.35rem,2.6vw,1.9rem)] font-bold leading-snug text-land-ink">
                {t(lang, step.title)}
              </h3>
              <p className="mt-4 max-w-2xl text-[16.5px] leading-relaxed text-land-muted">{t(lang, step.body)}</p>

              <div className="mt-auto flex items-center gap-4 pt-10">
                <div className="neu-inset flex h-2.5 flex-1 gap-1 overflow-hidden rounded-full p-0.5">
                  {STEPS.map((item, i) => (
                    <span
                      key={item.title}
                      className={cn(
                        'h-full flex-1 rounded-full transition-colors',
                        i <= active ? 'bg-land-ember' : 'bg-land-lo/10',
                      )}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => focusStep(active + 1)}
                  className={cn(
                    'neu flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-land-ember active:neu-inset',
                    focusRing,
                  )}
                  aria-label={`${t(lang, 'ld.how.step')} ${((active + 1) % STEPS.length) + 1}`}
                >
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </button>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
