import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { useSession } from '@/context/SessionContext'
import { t } from '@/lib/i18n'

export function RequireAuth() {
  const { user, loading } = useAuth()
  const { lang } = useSession()
  const location = useLocation()

  if (loading) {
    return <p className="px-4 py-10 text-center text-muted-foreground">{t(lang, 'login.loading')}</p>
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  return <Outlet />
}
