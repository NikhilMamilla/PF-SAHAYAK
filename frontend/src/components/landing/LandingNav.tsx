import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Menu, Moon, ShieldCheck, Sun, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { t } from '@/lib/i18n'
import { useSession } from '@/context/SessionContext'
import type { LandingTheme } from './theme'
import { emberButton, focusRing } from './styles'

export function LandingNav({ theme, onToggleTheme }: { theme: LandingTheme; onToggleTheme: () => void }) {
  const { lang, setLang } = useSession()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const links = [
    { href: '#problem', label: t(lang, 'ld.nav.problem') },
    { href: '#how-it-works', label: t(lang, 'ld.nav.how') },
    { href: '#prevent', label: t(lang, 'ld.nav.prevent') },
    { href: '#why-ai', label: t(lang, 'ld.nav.why') },
    { href: '#capabilities', label: t(lang, 'ld.nav.does') },
    { href: '#voices', label: t(lang, 'ld.nav.voices') },
    { href: '#transparency', label: t(lang, 'ld.nav.trust') },
    { href: '#compare', label: t(lang, 'ld.nav.compare') },
    { href: '#evaluator', label: t(lang, 'ld.nav.eval') },
  ]

  const themeLabel = theme === 'dark' ? t(lang, 'ld.theme.toLight') : t(lang, 'ld.theme.toDark')

  return (
    <div className="fixed inset-x-0 top-0 z-50 px-4 pt-4 sm:pt-5">
      <nav
        aria-label={t(lang, 'nav.primary')}
        className={cn(
          'glass mx-auto flex h-14 w-full max-w-6xl items-center gap-2 rounded-full pl-4 pr-2 transition-all duration-300',
          scrolled && 'land-shadow',
        )}
      >
        <Link to="/" className={cn('flex shrink-0 items-center gap-2.5 rounded-full', focusRing)}>
          <span className="skeu-ember flex h-8 w-8 items-center justify-center rounded-full text-land-bg">
            <ShieldCheck className="h-4 w-4" aria-hidden />
          </span>
          <span className="font-heading text-[15px] font-bold tracking-tight text-land-ink">{t(lang, 'nav.sahayak')}</span>
        </Link>

        <div className="mx-auto hidden items-center gap-0.5 xl:flex">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={cn(
                'whitespace-nowrap rounded-full px-2.5 py-2 text-[13px] font-medium text-land-muted transition-colors hover:text-land-ink',
                focusRing,
              )}
            >
              {link.label}
            </a>
          ))}
        </div>

        <div className="ml-auto flex items-center gap-2 xl:ml-0">
          <div
            className="neu-inset hidden items-center rounded-full p-1 sm:flex"
            role="group"
            aria-label={lang === 'hi' ? 'भाषा' : 'Language'}
          >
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
              'neu flex h-9 w-9 items-center justify-center rounded-full text-land-muted transition-colors hover:text-land-ember active:neu-inset',
              focusRing,
            )}
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" aria-hidden /> : <Moon className="h-4 w-4" aria-hidden />}
          </button>

          <Link to="/login" className={cn(emberButton, 'hidden h-9 min-h-0 px-5 text-[14px] sm:inline-flex')}>
            {t(lang, 'login.submit')}
          </Link>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? t(lang, 'ld.nav.close') : t(lang, 'ld.nav.menu')}
            className={cn('neu flex h-9 w-9 items-center justify-center rounded-full text-land-ink xl:hidden', focusRing)}
          >
            {open ? <X className="h-4 w-4" aria-hidden /> : <Menu className="h-4 w-4" aria-hidden />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="glass mx-auto mt-2 w-full max-w-6xl rounded-3xl p-3 land-shadow xl:hidden">
          <div className="grid sm:grid-cols-2">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={cn(
                  'rounded-2xl px-4 py-3 text-[15px] font-medium text-land-ink transition-colors hover:text-land-ember',
                  focusRing,
                )}
              >
                {link.label}
              </a>
            ))}
          </div>
          <div className="mt-2 flex items-center gap-2 border-t border-land-line/60 pt-3">
            <div className="neu-inset flex items-center rounded-full p-1" role="group">
              {(['en', 'hi'] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  className={cn(
                    'rounded-full px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider',
                    focusRing,
                    lang === code ? 'skeu-ember text-land-bg' : 'text-land-muted',
                  )}
                >
                  {code === 'en' ? 'EN' : 'हिं'}
                </button>
              ))}
            </div>
            <Link to="/login" onClick={() => setOpen(false)} className={cn(emberButton, 'ml-auto h-10 min-h-0')}>
              {t(lang, 'login.submit')}
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
