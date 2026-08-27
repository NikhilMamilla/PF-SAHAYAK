import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertCircle, AlertTriangle, ArrowRight, Check, XCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { api } from '@/lib/api'
import { t } from '@/lib/i18n'
import { useSession } from '@/context/SessionContext'
import { clayCard, emberButton, focusRing, neuCard } from '@/components/landing/styles'
import { startDemoMode } from '@/components/claim/DemoGuide'
import type { Scenario } from '@/types'

const THUMB = {
  READY: { labelKey: 'status.ready', tone: 'text-land-jade', Icon: Check },
  REJECTED: { labelKey: 'demo.rejectedClaim', tone: 'text-land-ember', Icon: XCircle },
  DEFAULT: { labelKey: 'status.needsAttention', tone: 'text-land-saffron', Icon: AlertTriangle },
} as const

function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
}

export function DemoLoginPage() {
  const [scenarios, setScenarios] = useState<Scenario[]>([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')
  const navigate = useNavigate()
  const { selectPersona, lang } = useSession()

  useEffect(() => {
    api
      .scenarios()
      .then(setScenarios)
      .catch(() => setError(t(lang, 'demo.error')))
  }, [lang])

  async function continueAs(id: string) {
    setBusy(id)
    try {
      await selectPersona(id)
      navigate('/dashboard')
    } finally {
      setBusy('')
    }
  }

  async function startJudgeDemo() {
    setBusy('demo-002')
    try {
      startDemoMode()
      await selectPersona('demo-002')
      navigate('/claims/readiness')
    } finally {
      setBusy('')
    }
  }

  return (
    <div className="mx-auto max-w-4xl">
      <header>
        <h1 className="display-cut font-hero text-[clamp(1.5rem,3.4vw,2rem)] font-bold leading-[1.1] tracking-[-0.012em] text-land-ink">
          {t(lang, 'demo.title')}
        </h1>
        <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-land-muted">{t(lang, 'demo.lead')}</p>
        <button
          type="button"
          onClick={() => void startJudgeDemo()}
          disabled={Boolean(busy)}
          className={cn(emberButton, 'mt-4')}
        >
          {t(lang, 'judge.start')}
          <ArrowRight className="h-4 w-4" aria-hidden />
        </button>
        <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-land-muted">{t(lang, 'judge.lead')}</p>
      </header>

      {error && (
        <p role="alert" className="mt-4 flex gap-2 text-[13.5px] font-medium text-land-ember">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          {error}
        </p>
      )}

      <ul className="mt-5 grid gap-3.5 sm:grid-cols-2">
        {scenarios.map((scenario) => {
          const thumb = THUMB[scenario.thumbnail_status as keyof typeof THUMB] || THUMB.DEFAULT
          const ThumbIcon = thumb.Icon
          return (
            <li key={scenario.member_id}>
              <button
                type="button"
                onClick={() => void continueAs(scenario.member_id)}
                disabled={Boolean(busy)}
                className={cn(clayCard, 'flex h-full w-full flex-col p-4 text-left disabled:opacity-70', focusRing)}
              >
                <div className="flex items-start gap-3">
                  <span className="skeu flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-mono text-[12px] font-bold text-land-ember">
                    {initials(scenario.display_name)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-heading text-[15.5px] font-bold leading-snug text-land-ink">
                      {scenario.display_name}
                    </span>
                    <span className={cn('mt-0.5 flex items-center gap-1.5 text-[12px] font-semibold', thumb.tone)}>
                      <ThumbIcon className="h-3.5 w-3.5 shrink-0" aria-hidden />
                      {t(lang, thumb.labelKey)}
                    </span>
                  </span>
                </div>

                <p className="mt-3 flex-1 text-[13px] leading-relaxed text-land-muted">
                  {t(lang, `sit.${scenario.member_id}`)}
                </p>

                <span className={cn(emberButton, 'mt-4 w-full')}>
                  {t(lang, 'demo.continueShort')}
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </span>
              </button>
            </li>
          )
        })}

        {scenarios.length === 0 &&
          !error &&
          [0, 1, 2, 3].map((key) => <li key={key} className={cn(neuCard, 'h-44 animate-pulse')} />)}
      </ul>
    </div>
  )
}
