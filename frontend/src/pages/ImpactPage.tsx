import { clayCard, neuCard } from '@/components/landing/styles'
import { t } from '@/lib/i18n'
import { useSession } from '@/context/SessionContext'

const STATS = [
  { k: 'impact.s1k', v: 'impact.s1v' },
  { k: 'impact.s2k', v: 'impact.s2v' },
  { k: 'impact.s3k', v: 'impact.s3v' },
] as const

export function ImpactPage() {
  const { lang } = useSession()
  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="display-cut font-hero text-[clamp(1.5rem,3.4vw,2rem)] font-bold text-land-ink">
        {t(lang, 'impact.title')}
      </h1>
      <p className="mt-2 max-w-2xl text-[14.5px] leading-relaxed text-land-muted">{t(lang, 'impact.lead')}</p>
      <ul className="mt-6 grid gap-3 sm:grid-cols-3">
        {STATS.map((stat) => (
          <li key={stat.k} className={`${clayCard} p-5`}>
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-land-muted">{t(lang, stat.k)}</p>
            <p className="mt-3 font-heading text-[22px] font-bold text-land-ink">{t(lang, stat.v)}</p>
            <p className="mt-2 text-[12px] text-land-saffron">{t(lang, 'dash.bal.illus')}</p>
          </li>
        ))}
      </ul>
      <p className={`${neuCard} mt-5 p-4 text-[13px] leading-relaxed text-land-muted`}>{t(lang, 'disclaimer')}</p>
    </div>
  )
}
