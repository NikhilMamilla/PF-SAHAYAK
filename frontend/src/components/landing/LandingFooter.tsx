import { Link } from 'react-router-dom'
import { Moon, ShieldCheck, Sun } from 'lucide-react'
import { cn } from '@/lib/utils'
import { t } from '@/lib/i18n'
import { useSession } from '@/context/SessionContext'
import type { LandingTheme } from './theme'
import { focusRing, quietLink } from './styles'

export function LandingFooter({ theme, onToggleTheme }: { theme: LandingTheme; onToggleTheme: () => void }) {
  const { lang } = useSession()

  const columns = [
    {
      title: t(lang, 'ld.foot.productT'),
      links: [
        { label: t(lang, 'ld.nav.how'), to: '#how-it-works', anchor: true },
        { label: t(lang, 'ld.nav.prevent'), to: '#prevent', anchor: true },
        { label: t(lang, 'ld.nav.why'), to: '#why-ai', anchor: true },
        { label: t(lang, 'ld.foot.readiness'), to: '#capabilities', anchor: true },
        { label: t(lang, 'ld.foot.decoder'), to: '#capabilities', anchor: true },
      ],
    },
    {
      title: t(lang, 'ld.foot.aboutT'),
      links: [
        { label: t(lang, 'ld.nav.problem'), to: '#problem', anchor: true },
        { label: t(lang, 'ld.nav.voices'), to: '#voices', anchor: true },
        { label: t(lang, 'ld.nav.trust'), to: '#transparency', anchor: true },
        { label: t(lang, 'ld.nav.compare'), to: '#compare', anchor: true },
        { label: t(lang, 'ld.foot.aboutProto'), to: '/about', anchor: false },
      ],
    },
    {
      title: t(lang, 'ld.foot.accessT'),
      links: [
        { label: t(lang, 'login.submit'), to: '/login', anchor: false },
        { label: t(lang, 'ld.nav.eval'), to: '#evaluator', anchor: true },
        { label: t(lang, 'ld.foot.sources'), to: '/about#sources', anchor: false },
        { label: t(lang, 'nav.faq'), to: '/help', anchor: false },
      ],
    },
  ]

  const themeLabel = theme === 'dark' ? t(lang, 'ld.theme.toLight') : t(lang, 'ld.theme.toDark')

  return (
    <footer className="border-t border-land-line/60 px-5 pb-10 pt-14 sm:px-8">
      <div className="mx-auto w-full max-w-6xl">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Link to="/" className={cn('inline-flex items-center gap-2.5 rounded-full', focusRing)}>
              <span className="skeu-ember flex h-8 w-8 items-center justify-center rounded-full text-land-bg">
                <ShieldCheck className="h-4 w-4" aria-hidden />
              </span>
              <span className="font-heading text-[15px] font-bold text-land-ink">{t(lang, 'nav.sahayak')}</span>
            </Link>
            <p className="mt-4 max-w-sm text-[14px] leading-relaxed text-land-muted">{t(lang, 'ld.foot.blurb')}</p>
            <p className="mt-4 font-mono text-[10.5px] uppercase tracking-[0.14em] text-land-muted">
              {t(lang, 'land.trust')}
            </p>
          </div>

          {columns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h2 className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-land-muted">{column.title}</h2>
              <ul className="mt-4 space-y-2.5 text-[14px]">
                {column.links.map((link) => (
                  <li key={`${column.title}-${link.label}`}>
                    {link.anchor ? (
                      <a href={link.to} className={quietLink}>
                        {link.label}
                      </a>
                    ) : (
                      <Link to={link.to} className={quietLink}>
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-12 border-t border-land-line/60 pt-7">
          <p className="max-w-3xl text-[12.5px] leading-relaxed text-land-muted">{t(lang, 'ld.foot.legal')}</p>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-land-muted">
              {t(lang, 'ld.foot.bottom')}
            </p>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={themeLabel}
              className={cn(
                'ml-auto inline-flex items-center gap-2 rounded-full border border-land-line px-3.5 py-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-land-muted transition-colors hover:border-land-ember/40 hover:text-land-ember',
                focusRing,
              )}
            >
              {theme === 'dark' ? <Sun className="h-3.5 w-3.5" aria-hidden /> : <Moon className="h-3.5 w-3.5" aria-hidden />}
              {theme === 'dark' ? 'Light' : 'Dark'}
            </button>
          </div>
        </div>
      </div>
    </footer>
  )
}
