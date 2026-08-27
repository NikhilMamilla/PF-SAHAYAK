import { Link } from 'react-router-dom'
import { ShieldCheck } from 'lucide-react'
import { LangToggle } from '@/components/LangToggle'
import { t } from '@/lib/i18n'
import { useSession } from '@/context/SessionContext'

export function PublicHeader() {
  const { lang } = useSession()
  return (
    <header className="sticky top-0 z-30 h-16 bg-primary-900 text-white">
      <div className="mx-auto flex h-16 max-w-5xl items-center gap-3 px-4">
        <Link to="/" className="flex shrink-0 items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-primary-100" aria-hidden />
          <span className="font-heading font-bold">{t(lang, 'nav.sahayak')}</span>
        </Link>
        <nav className="mx-auto hidden max-w-[50%] items-center gap-1 overflow-x-auto sm:flex" aria-label={t(lang, 'nav.primary')}>
          <a href="/#how-it-works" className="rounded-md px-3 py-2 text-[15px] font-medium text-white/80 hover:bg-white/10 hover:text-white">
            {t(lang, 'land.nav.how')}
          </a>
          <a href="/#why-ai" className="rounded-md px-3 py-2 text-[15px] font-medium text-white/80 hover:bg-white/10 hover:text-white">
            {t(lang, 'land.nav.why')}
          </a>
          <a href="/#transparency" className="rounded-md px-3 py-2 text-[15px] font-medium text-white/80 hover:bg-white/10 hover:text-white">
            {t(lang, 'nav.about')}
          </a>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <LangToggle inverted />
          <Link
            to="/login"
            className="inline-flex min-h-9 items-center rounded-md bg-primary-500 px-3 py-2 text-small font-semibold text-white hover:bg-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            {t(lang, 'login.submit')}
          </Link>
        </div>
      </div>
    </header>
  )
}
