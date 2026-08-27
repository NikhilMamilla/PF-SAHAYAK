import { cn } from '@/lib/utils'
import { t } from '@/lib/i18n'
import { useSession } from '@/context/SessionContext'

const STEP_KEYS = ['tracker.submitted', 'tracker.checked', 'tracker.fixed', 'tracker.ready'] as const
export type TrackerStage = 'submitted' | 'checked' | 'fixed' | 'ready'

const STAGE_INDEX: Record<TrackerStage, number> = {
  submitted: 0,
  checked: 1,
  fixed: 2,
  ready: 3,
}

export function ProgressTracker({ stage }: { stage: TrackerStage }) {
  const { lang } = useSession()
  const current = STAGE_INDEX[stage]
  return (
    <ol className="mb-6 flex items-center gap-2 text-small" aria-label={t(lang, 'tracker.aria')}>
      {STEP_KEYS.map((key, i) => (
        <li key={key} className="flex min-w-0 flex-1 items-center gap-2">
          <span
            className={cn(
              'flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-bold',
              i <= current ? 'skeu-ember text-land-bg' : 'neu text-land-muted',
            )}
          >
            {i + 1}
          </span>
          <span
            className={cn(
              'hidden leading-tight sm:inline',
              i <= current ? 'font-semibold text-land-ink' : 'text-land-muted',
            )}
          >
            {t(lang, key)}
          </span>
          {i < STEP_KEYS.length - 1 && (
            <span className={cn('h-px flex-1', i < current ? 'bg-land-ember' : 'bg-land-line')} />
          )}
        </li>
      ))}
    </ol>
  )
}
