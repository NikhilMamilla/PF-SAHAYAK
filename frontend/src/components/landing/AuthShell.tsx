import { useId, type InputHTMLAttributes, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Check, Moon, ShieldCheck, Sun } from 'lucide-react'
import { cn } from '@/lib/utils'
import { t } from '@/lib/i18n'
import { useSession } from '@/context/SessionContext'
import type { LandingTheme } from './theme'
import { clayCard, focusRing } from './styles'

const SIDE_POINTS = ['auth.side.b1', 'auth.side.b2', 'auth.side.b3'] as const

export function AuthField({
  label,
  className,
  ...props
}: { label: string } & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="block text-[13px] font-semibold text-land-ink">
        {label}
      </label>
      <input
        id={id}
        className={cn(
          'neu-inset mt-1.5 block min-h-11 w-full rounded-2xl border-0 px-4 text-[15px] text-land-ink placeholder:text-land-muted/70',
          focusRing,
          className,
        )}
        {...props}
      />
    </div>
  )
}

export function AuthShell({
  theme,
  onToggleTheme,
  title,
  children,
}: {
  theme: LandingTheme
  onToggleTheme: () => void
  title: string
  children: ReactNode
}) {
  const { lang, setLang } = useSession()
  const themeLabel = theme === 'dark' ? t(lang, 'ld.theme.toLight') : t(lang, 'ld.theme.toDark')

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-land-bg px-4 py-4 text-land-ink sm:px-6 lg:h-screen">
      <div className="pointer-events-none absolute inset-0 land-glow" aria-hidden />
      <div className="pointer-events-none absolute inset-0 land-grid opacity-60" aria-hidden />

      <div className="relative mx-auto flex w-full max-w-6xl flex-1 flex-col">
        <header className="glass flex h-12 shrink-0 items-center gap-2 rounded-full pl-2.5 pr-2">
          <Link to="/" className={cn('flex shrink-0 items-center gap-2.5 rounded-full', focusRing)}>
            <span className="skeu-ember flex h-8 w-8 items-center justify-center rounded-full text-land-bg">
              <ShieldCheck className="h-4 w-4" aria-hidden />
            </span>
            <span className="font-heading text-[15px] font-bold tracking-tight text-land-ink">
              {t(lang, 'nav.sahayak')}
            </span>
          </Link>

          <div className="ml-auto flex items-center gap-2">
            <div className="neu-inset hidden items-center rounded-full p-1 sm:flex" role="group">
              {(['en', 'hi'] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  className={cn(
                    'rounded-full px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider transition-colors',
                    focusRing,
                    lang === code ? 'skeu-ember text-land-bg' : 'text-land-muted hover:text-land-ink',
                  )}
                >
                  {code === 'en' ? 'EN' : 'हिं'}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={themeLabel}
              title={themeLabel}
              className={cn(
                'neu flex h-9 w-9 items-center justify-center rounded-full text-land-muted hover:text-land-ember active:neu-inset',
                focusRing,
              )}
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" aria-hidden /> : <Moon className="h-4 w-4" aria-hidden />}
            </button>

            <Link
              to="/"
              className={cn(
                'neu inline-flex h-9 items-center gap-2 rounded-full px-3.5 text-[13.5px] font-semibold text-land-ink hover:text-land-ember active:neu-inset',
                focusRing,
              )}
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
              <span className="hidden sm:inline">{t(lang, 'auth.back')}</span>
            </Link>
          </div>
        </header>

        <div className="grid flex-1 items-center gap-10 pt-5 lg:grid-cols-[0.85fr_1.15fr] lg:pt-0">
          <section className="hidden lg:block">
            <p className="neu inline-flex items-center gap-2 rounded-full px-3.5 py-2 font-mono text-[10.5px] uppercase tracking-[0.18em] text-land-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-land-ember" aria-hidden />
              {t(lang, 'auth.eyebrow')}
            </p>
            <h2 className="display-cut mt-5 font-hero text-[clamp(1.6rem,2.9vw,2.3rem)] font-bold leading-[1.1] tracking-[-0.012em] text-land-ink">
              {t(lang, 'auth.side.h')}
            </h2>

            <ul className="mt-6 space-y-2">
              {SIDE_POINTS.map((point) => (
                <li key={point} className="neu flex items-center gap-3 rounded-2xl px-4 py-2.5">
                  <Check className="h-4 w-4 shrink-0 text-land-jade" aria-hidden />
                  <span className="text-[14px] leading-snug text-land-ink">{t(lang, point)}</span>
                </li>
              ))}
            </ul>

            <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.14em] text-land-muted">
              {t(lang, 'land.trust')}
            </p>
          </section>

          <section>
            <div className={cn(clayCard, 'p-6 sm:p-7')}>
              <h1 className="font-heading text-[22px] font-bold leading-snug text-land-ink sm:text-[24px]">{title}</h1>
              {children}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
