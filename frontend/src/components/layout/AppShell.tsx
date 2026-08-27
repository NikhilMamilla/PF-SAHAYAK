import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { CircleUser, LogOut, Menu, Moon, Repeat, ShieldCheck, Sun, Type, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { t } from '@/lib/i18n'
import { APP_NAV, currentSectionKey } from '@/lib/appNav'
import { useAuth } from '@/context/AuthContext'
import { useSession } from '@/context/SessionContext'
import { useTheme } from '@/context/ThemeContext'
import { focusRing } from '@/components/landing/styles'
import { MEMBERS } from '@/data/members'
import { DemoGuide } from '@/components/claim/DemoGuide'

function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
}

function SidebarBody({ onNavigate }: { onNavigate?: () => void }) {
  const { pathname } = useLocation()
  const { lang, member } = useSession()
  const { signOut } = useAuth()
  const navigate = useNavigate()

  async function onSignOut() {
    await signOut()
    navigate('/', { replace: true })
  }

  return (
    <div className="flex h-full flex-col">
      <Link
        to="/dashboard"
        onClick={onNavigate}
        className={cn('flex shrink-0 items-center gap-2.5 rounded-full px-1 py-1', focusRing)}
      >
        <span className="skeu-ember flex h-9 w-9 items-center justify-center rounded-full text-land-bg">
          <ShieldCheck className="h-4 w-4" aria-hidden />
        </span>
        <span className="font-heading text-[15px] font-bold tracking-tight text-land-ink">{t(lang, 'nav.sahayak')}</span>
      </Link>

      <nav className="mt-5 flex-1 space-y-5 overflow-y-auto pr-1" aria-label={t(lang, 'nav.primary')}>
        {APP_NAV.map((group) => (
          <div key={group.titleKey}>
            <p className="px-3 font-mono text-[9.5px] uppercase tracking-[0.18em] text-land-muted/80">
              {t(lang, group.titleKey)}
            </p>
            <ul className="mt-2 space-y-1">
              {group.items.map((item) => {
                const active = item.match(pathname)
                const Icon = item.icon
                return (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      onClick={onNavigate}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'flex items-center gap-2.5 rounded-2xl px-3 py-2 text-[13.5px] transition-colors',
                        focusRing,
                        active
                          ? 'neu-inset font-semibold text-land-ink'
                          : 'text-land-muted hover:text-land-ink',
                      )}
                    >
                      <Icon
                        className={cn('h-4 w-4 shrink-0', active || item.flagship ? 'text-land-ember' : '')}
                        aria-hidden
                      />
                      <span className="truncate">{t(lang, item.labelKey)}</span>
                      {item.flagship && !active && (
                        <span className="ml-auto h-1.5 w-1.5 shrink-0 rounded-full bg-land-ember/70" aria-hidden />
                      )}
                    </NavLink>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="mt-4 shrink-0 space-y-2">
        <div className="neu flex items-center gap-2.5 rounded-2xl px-3 py-2.5">
          {member ? (
            <span className="skeu flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-bold text-land-ember">
              {initials(member.display_name)}
            </span>
          ) : (
            <CircleUser className="h-8 w-8 shrink-0 text-land-muted" aria-hidden />
          )}
          <div className="min-w-0">
            <p className="truncate text-[13px] font-semibold text-land-ink">
              {member ? member.display_name : t(lang, 'shell.noPersona')}
            </p>
            <p className="truncate font-mono text-[10.5px] text-land-muted">
              {member ? member.masked_uan : t(lang, 'shell.persona')}
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <Link
            to="/demo-login"
            onClick={onNavigate}
            className={cn(
              'neu inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-full px-2 text-[12.5px] font-semibold text-land-ink hover:text-land-ember active:neu-inset',
              focusRing,
            )}
          >
            <Repeat className="h-3.5 w-3.5" aria-hidden />
            {t(lang, 'common.switchPersona')}
          </Link>
          <button
            type="button"
            onClick={() => void onSignOut()}
            className={cn(
              'neu inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-land-muted hover:text-land-ember active:neu-inset',
              focusRing,
            )}
            aria-label={t(lang, 'login.signOut')}
            title={t(lang, 'login.signOut')}
          >
            <LogOut className="h-4 w-4" aria-hidden />
          </button>
        </div>
      </div>
    </div>
  )
}

export function AppShell() {
  const { pathname } = useLocation()
  const { lang, setLang, member, selectPersona } = useSession()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const [drawer, setDrawer] = useState(false)
  const [largeText, setLargeText] = useState(() => {
    try {
      return localStorage.getItem('pf-sahayak-text') === 'large'
    } catch {
      return false
    }
  })

  useEffect(() => {
    document.documentElement.dataset.textSize = largeText ? 'large' : 'normal'
    try {
      localStorage.setItem('pf-sahayak-text', largeText ? 'large' : 'normal')
    } catch {
      /* ignore */
    }
  }, [largeText])

  useEffect(() => {
    setDrawer(false)
    /* Instant, not smooth: html has scroll-behavior: smooth for the landing anchors. */
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])

  const themeLabel = theme === 'dark' ? t(lang, 'ld.theme.toLight') : t(lang, 'ld.theme.toDark')

  return (
    <div className="relative min-h-screen bg-land-bg text-land-ink">
      <div className="pointer-events-none fixed inset-0 land-glow" aria-hidden />
      <div className="pointer-events-none fixed inset-0 land-grid opacity-50" aria-hidden />

      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[16.5rem] p-3 lg:block">
        <div className="glass h-full rounded-[28px] p-3.5">
          <SidebarBody />
        </div>
      </aside>

      {drawer && (
        <>
          <button
            type="button"
            aria-label={t(lang, 'ld.nav.close')}
            onClick={() => setDrawer(false)}
            className="fixed inset-0 z-40 bg-land-lo/50 backdrop-blur-sm lg:hidden"
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-[17rem] max-w-[85vw] p-3 lg:hidden">
            <div className="glass h-full rounded-[28px] p-3.5">
              <SidebarBody onNavigate={() => setDrawer(false)} />
            </div>
          </aside>
        </>
      )}

      <div className="relative lg:pl-[16.5rem]">
        <header className="sticky top-0 z-30 px-3 pt-3 sm:px-4">
          <div className="glass flex h-14 items-center gap-2 rounded-full pl-2.5 pr-2.5">
            <button
              type="button"
              onClick={() => setDrawer(true)}
              aria-label={t(lang, 'ld.nav.menu')}
              className={cn(
                'neu flex h-9 w-9 items-center justify-center rounded-full text-land-ink active:neu-inset lg:hidden',
                focusRing,
              )}
            >
              <Menu className="h-4 w-4" aria-hidden />
            </button>

            <h2 className="ml-1 truncate font-heading text-[15px] font-bold tracking-tight text-land-ink sm:text-[16px]">
              {t(lang, currentSectionKey(pathname))}
            </h2>

            <div className="ml-auto flex shrink-0 items-center gap-2">
              <label className="sr-only" htmlFor="persona-switch">
                {t(lang, 'common.switchPersona')}
              </label>
              <select
                id="persona-switch"
                value={member?.member_id || ''}
                onChange={(event) => {
                  const id = event.target.value
                  if (!id) return
                  void selectPersona(id)
                    .then(() => navigate('/dashboard'))
                    .catch(() => {})
                }}
                className="neu h-9 max-w-[8.5rem] rounded-full border-0 bg-transparent px-2 font-mono text-[11px] text-land-ink sm:max-w-[10rem] sm:px-3"
              >
                {!member && <option value="">{t(lang, 'shell.noPersona')}</option>}
                {MEMBERS.map((item) => (
                  <option key={item.member_id} value={item.member_id}>
                    {item.display_name}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => setLargeText((on) => !on)}
                aria-pressed={largeText}
                title={largeText ? t(lang, 'a11y.normal') : t(lang, 'a11y.large')}
                className={cn(
                  'neu inline-flex h-9 items-center rounded-full px-3 font-mono text-[11px] font-semibold text-land-muted hover:text-land-ember sm:inline-flex',
                  focusRing,
                )}
              >
                <Type className="mr-1.5 h-3.5 w-3.5" aria-hidden />
                {largeText ? 'A' : 'A+'}
              </button>
              <div className="neu-inset hidden items-center rounded-full p-1 sm:flex" role="group">
                {(['en', 'hi'] as const).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setLang(code)}
                    aria-pressed={lang === code}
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
                onClick={toggleTheme}
                aria-label={themeLabel}
                title={themeLabel}
                className={cn(
                  'neu flex h-9 w-9 items-center justify-center rounded-full text-land-muted hover:text-land-ember active:neu-inset',
                  focusRing,
                )}
              >
                {theme === 'dark' ? <Sun className="h-4 w-4" aria-hidden /> : <Moon className="h-4 w-4" aria-hidden />}
              </button>
            </div>
          </div>
        </header>

        <p className="mx-auto mt-3 flex max-w-6xl items-start gap-2 px-4 text-[12px] leading-relaxed text-land-muted">
          <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-land-saffron" aria-hidden />
          {t(lang, 'disclaimer')}
        </p>

        <main className="mx-auto w-full max-w-6xl px-4 pb-14 pt-5">
          <Outlet />
        </main>

        <footer className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-3 gap-y-1 border-t border-land-line/60 px-4 py-5 text-[12px] text-land-muted">
          <span>{t(lang, 'shell.legal')}</span>
          <Link to="/about" className={cn('hover:text-land-ember', focusRing)}>
            {t(lang, 'nav.about')}
          </Link>
          <Link to="/impact" className={cn('hover:text-land-ember', focusRing)}>
            {t(lang, 'nav.impact')}
          </Link>
          <Link to="/help" className={cn('hover:text-land-ember', focusRing)}>
            {t(lang, 'nav.faq')}
          </Link>
        </footer>
      </div>

      {drawer && (
        <button
          type="button"
          aria-label={t(lang, 'ld.nav.close')}
          onClick={() => setDrawer(false)}
          className={cn(
            'neu fixed right-4 top-4 z-50 flex h-9 w-9 items-center justify-center rounded-full text-land-ink lg:hidden',
            focusRing,
          )}
        >
          <X className="h-4 w-4" aria-hidden />
        </button>
      )}

      <DemoGuide />
    </div>
  )
}
