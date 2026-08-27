import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ListChecks, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { t } from '@/lib/i18n'
import { useSession } from '@/context/SessionContext'
import { clayCard, focusRing } from '@/components/landing/styles'

const DEMO_KEY = 'pf-sahayak-demo'

export function isDemoMode() {
  try {
    return sessionStorage.getItem(DEMO_KEY) === '1'
  } catch {
    return false
  }
}

export function startDemoMode() {
  try {
    sessionStorage.setItem(DEMO_KEY, '1')
  } catch {
    /* ignore */
  }
}

export function stopDemoMode() {
  try {
    sessionStorage.removeItem(DEMO_KEY)
  } catch {
    /* ignore */
  }
}

const STEPS: { to: string; key: string; match?: (p: string) => boolean }[] = [
  { to: '/demo-login', key: 'judge.s1' },
  { to: '/claims/readiness', key: 'judge.s2' },
  { to: '/claims/readiness/result', key: 'judge.s3' },
  { to: '/claims/readiness/result', key: 'judge.s4' },
  { to: '/claims/readiness/fix', key: 'judge.s5' },
  { to: '/claims/readiness/result', key: 'judge.s6' },
  { to: '/claims/readiness/result', key: 'judge.s7' },
  { to: '/demo-login', key: 'judge.s8' },
  { to: '/claims/decoder', key: 'judge.s9' },
  { to: '/claims/decoder/result', key: 'judge.s10' },
  { to: '/grievance', key: 'judge.s11' },
]

export function DemoGuide() {
  const { lang, selectPersona } = useSession()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [on, setOn] = useState(isDemoMode)
  const [open, setOpen] = useState(true)

  useEffect(() => {
    setOn(isDemoMode())
  }, [pathname])

  if (!on) return null

  return (
    <div className="fixed bottom-3 right-3 z-40 w-[min(100%-1.5rem,20rem)]">
      <div className={cn(clayCard, 'p-3')}>
        <div className="flex items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 text-[12.5px] font-semibold text-land-ink">
            <ListChecks className="h-3.5 w-3.5 text-land-ember" aria-hidden />
            {t(lang, 'judge.title')}
          </p>
          <div className="flex gap-1">
            <button type="button" className={cn('rounded px-2 text-[11px]', focusRing)} onClick={() => setOpen((v) => !v)}>
              {open ? '–' : '+'}
            </button>
            <button
              type="button"
              className={cn('rounded p-1', focusRing)}
              aria-label={t(lang, 'sim.close')}
              onClick={() => {
                stopDemoMode()
                setOn(false)
              }}
            >
              <X className="h-3.5 w-3.5" aria-hidden />
            </button>
          </div>
        </div>
        {open && (
          <ol className="mt-2 max-h-56 space-y-1 overflow-y-auto text-[11.5px]">
            {STEPS.map((step, i) => {
              const here = step.match ? step.match(pathname) : pathname === step.to || pathname.startsWith(step.to)
              return (
                <li key={`${step.key}-${i}`}>
                  <Link
                    to={step.to}
                    className={cn('block rounded-lg px-2 py-1', here ? 'bg-land-ember/10 font-semibold text-land-ember' : 'text-land-muted', focusRing)}
                  >
                    {i + 1}. {t(lang, step.key)}
                  </Link>
                </li>
              )
            })}
          </ol>
        )}
        {open && (
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              className={cn('text-[11.5px] font-semibold text-land-ember', focusRing)}
              onClick={() => void selectPersona('demo-002').then(() => navigate('/claims/readiness'))}
            >
              {t(lang, 'judge.yagna')}
            </button>
            <button
              type="button"
              className={cn('text-[11.5px] font-semibold text-land-ember', focusRing)}
              onClick={() => void selectPersona('demo-004').then(() => navigate('/claims/decoder'))}
            >
              {t(lang, 'judge.dhanush')}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
