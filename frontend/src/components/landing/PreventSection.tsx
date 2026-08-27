import { ArrowRight } from 'lucide-react'
import { t } from '@/lib/i18n'
import { useSession } from '@/context/SessionContext'
import { clayCard, neuCard, sectionShell } from './styles'
import { Reveal, SectionHead } from './ui'
import { cn } from '@/lib/utils'

const OLD = ['ld.path.old.1', 'ld.path.old.2', 'ld.path.old.3', 'ld.path.old.4', 'ld.path.old.5', 'ld.path.old.6'] as const
const NEW = ['ld.path.new.1', 'ld.path.new.2', 'ld.path.new.3', 'ld.path.new.4', 'ld.path.new.5', 'ld.path.new.6'] as const
const PIPE = [
  'ld.pipe.1',
  'ld.pipe.2',
  'ld.pipe.3',
  'ld.pipe.4',
  'ld.pipe.5',
  'ld.pipe.6',
] as const

export function PreventSection() {
  const { lang } = useSession()
  return (
    <section id="prevent" className={sectionShell}>
      <div className="mx-auto w-full max-w-6xl">
        <Reveal>
          <SectionHead
            eyebrow={t(lang, 'ld.path.eyebrow')}
            title={t(lang, 'ld.path.h')}
            lead={t(lang, 'ld.path.lead')}
          />
        </Reveal>

        <div className="mt-10 grid gap-4 lg:grid-cols-2">
          <Reveal className={cn(neuCard, 'p-5')}>
            <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-land-muted">{t(lang, 'ld.path.old')}</p>
            <ol className="mt-4 space-y-2">
              {OLD.map((key, i) => (
                <li key={key} className="flex items-center gap-2 text-[14px] text-land-ink">
                  <span className="font-mono text-[11px] text-land-muted">{i + 1}</span>
                  {t(lang, key)}
                  {i < OLD.length - 1 && <ArrowRight className="h-3.5 w-3.5 text-land-muted" aria-hidden />}
                </li>
              ))}
            </ol>
          </Reveal>
          <Reveal delay={80} className={cn(clayCard, 'p-5')}>
            <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-land-jade">{t(lang, 'ld.path.new')}</p>
            <ol className="mt-4 space-y-2">
              {NEW.map((key, i) => (
                <li key={key} className="flex items-center gap-2 text-[14px] text-land-ink">
                  <span className="font-mono text-[11px] text-land-muted">{i + 1}</span>
                  {t(lang, key)}
                  {i < NEW.length - 1 && <ArrowRight className="h-3.5 w-3.5 text-land-ember" aria-hidden />}
                </li>
              ))}
            </ol>
          </Reveal>
        </div>

        <Reveal className="mt-8">
          <p className="font-heading text-[16px] font-bold text-land-ink">{t(lang, 'ld.pipe.h')}</p>
          <p className="mt-1 text-[13.5px] text-land-muted">{t(lang, 'ld.pipe.lead')}</p>
          <ol className="mt-4 flex flex-wrap gap-2">
            {PIPE.map((key, i) => (
              <li key={key} className="neu flex items-center gap-2 rounded-full px-3 py-2 text-[13px] text-land-ink">
                <span className="font-mono text-[10px] text-land-muted">{i + 1}</span>
                {t(lang, key)}
              </li>
            ))}
          </ol>
          <p className="mt-4 inline-flex rounded-full bg-land-ember/10 px-3 py-1.5 font-mono text-[11px] font-semibold text-land-ember">
            {t(lang, 'hood.badge')}
          </p>
        </Reveal>
      </div>
    </section>
  )
}
