import { Navigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { useSession } from '@/context/SessionContext'
import { t } from '@/lib/i18n'
import { LandingPage } from '@/pages/LandingPage'
import { HomePage } from '@/pages/HomePage'

function AuthLoading() {
  const { lang } = useSession()
  return <p className="px-4 py-10 text-center text-muted-foreground">{t(lang, 'login.loading')}</p>
}

/** Unauthenticated visitors see the public landing page. Signed-in users see the goal-based Home. */
export function HomeGate() {
  const { user, loading } = useAuth()
  if (loading) return <AuthLoading />
  if (user) return <HomePage />
  return <LandingPage />
}

export function GuestOnly({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  if (loading) return <AuthLoading />
  if (user) return <Navigate to="/demo-login" replace />
  return <>{children}</>
}
