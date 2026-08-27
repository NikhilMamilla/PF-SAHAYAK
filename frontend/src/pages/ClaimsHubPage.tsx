import { Link } from 'react-router-dom'
import { useSession } from '@/context/SessionContext'
import { t } from '@/lib/i18n'
import { clayCard, focusRing } from '@/components/landing/styles'
import { cn } from '@/lib/utils'
import { JourneyStrip } from '@/components/claim/JourneyStrip'

export function ClaimsHubPage() {
  const { lang } = useSession()
  const cards = [
    { to: '/claims/readiness', title: 'claims.before.title', desc: 'claims.before.desc' },
    { to: '/claims/decoder', title: 'claims.after.title', desc: 'claims.after.desc' },
    { to: '/claims/documents', title: 'claims.docs.title', desc: 'claims.docs.desc' },
    { to: '/grievance', title: 'claims.gr.title', desc: 'claims.gr.desc' },
  ]
  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <JourneyStrip current="/claims" />
      <div>
        <h1 className="display-cut font-hero text-[clamp(1.5rem,3.4vw,2rem)] font-bold text-land-ink">
          {t(lang, 'claims.title')}
        </h1>
        <p className="mt-2 max-w-2xl text-[14.5px] leading-relaxed text-land-muted">{t(lang, 'claims.lead')}</p>
      </div>
      <div className="grid gap-3.5 md:grid-cols-2">
        {cards.map((card) => (
          <Link key={card.to} to={card.to} className={cn(clayCard, 'block p-5', focusRing)}>
            <h2 className="font-heading text-[16px] font-bold text-land-ink">{t(lang, card.title)}</h2>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-land-muted">{t(lang, card.desc)}</p>
          </Link>
        ))}
      </div>
      <Link to="/claims/status" className={cn('inline-block text-[14px] font-semibold text-land-ember', focusRing)}>
        {t(lang, 'claims.track')}
      </Link>
    </div>
  )
}
