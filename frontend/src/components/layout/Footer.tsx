import { Link } from 'react-router-dom'
import { t } from '@/lib/i18n'
import { useSession } from '@/context/SessionContext'
import { useAuth } from '@/context/AuthContext'
import { cn } from '@/lib/utils'

export function Footer() {
  const { lang } = useSession()
  const { user } = useAuth()
  return (
    <footer className={cn('mt-auto border-t border-neutral-200 bg-white', user ? 'pb-20 md:pb-0' : 'pb-6')}>
      <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-6 text-small text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <p className="leading-relaxed">{t(lang, 'footer.note')}</p>
        <nav className="flex flex-wrap gap-4" aria-label={t(lang, 'nav.footer')}>
          <Link to="/about" className="hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded">
            {t(lang, 'nav.about')}
          </Link>
          <Link to="/help" className="hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded">
            {t(lang, 'nav.faq')}
          </Link>
          <Link to="/about#sources" className="hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded">
            {t(lang, 'land.footer.sources')}
          </Link>
        </nav>
      </div>
    </footer>
  )
}
