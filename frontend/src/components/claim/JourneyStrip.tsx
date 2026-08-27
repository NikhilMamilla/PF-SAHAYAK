import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { t } from '@/lib/i18n'
import { useSession } from '@/context/SessionContext'
import { focusRing } from '@/components/landing/styles'

const STEPS = [
  { to: '/claims/readiness', key: 'journey.intake' },
  { to: '/claims/readiness/result', key: 'journey.radar' },
  { to: '/claims/readiness/fix', key: 'journey.fix' },
  { to: '/claims/decoder', key: 'journey.decoder' },
  { to: '/grievance', key: 'journey.grievance' },
] as const

export function JourneyStrip({ current }: { current?: string }) {
  const { lang } = useSession()
  return (
    <nav aria-label={t(lang, 'journey.label')} className="flex flex-wrap gap-1.5">
      {STEPS.map((step, i) => {
        const active =
          current === step.to ||
          (step.to === '/claims/decoder' && Boolean(current?.startsWith('/claims/decoder'))) ||
          (step.to === '/claims/readiness/result' && current === '/claims/readiness/result') ||
          (step.to === '/claims/readiness/fix' && Boolean(current?.startsWith('/claims/readiness/fix'))) ||
          (step.to === '/claims/readiness' && current === '/claims/readiness')
        return (
          <span key={step.to} className="flex items-center gap-1.5">
            {i > 0 && <span className="text-land-muted" aria-hidden>→</span>}
            <Link
              to={step.to}
              className={cn(
                'rounded-full px-2.5 py-1 text-[11.5px] font-semibold',
                active ? 'skeu-ember text-land-bg' : 'text-land-muted hover:text-land-ember',
                focusRing,
              )}
            >
              {t(lang, step.key)}
            </Link>
          </span>
        )
      })}
    </nav>
  )
}
