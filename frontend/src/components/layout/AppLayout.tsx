import { Outlet, useLocation } from 'react-router-dom'
import { DisclaimerBanner } from '@/components/DisclaimerBanner'
import { AppShell } from '@/components/layout/AppShell'
import { PublicHeader } from '@/components/layout/PublicHeader'
import { Footer } from '@/components/layout/Footer'
import { useAuth } from '@/context/AuthContext'
import { LANDING_BASE_BG, readStoredLandingTheme } from '@/components/landing/theme'

/** Routes that paint their own nav, palette and footer instead of the app chrome. */
const LANDING_ROUTES = ['/', '/login', '/signup']

export function AppLayout() {
  const { pathname } = useLocation()
  const { user, loading } = useAuth()
  const signedIn = Boolean(user)
  const standalone = LANDING_ROUTES.includes(pathname)

  if (loading) {
    return <div className="min-h-screen" style={{ backgroundColor: LANDING_BASE_BG[readStoredLandingTheme()] }} />
  }

  if (!signedIn && standalone) {
    return <Outlet />
  }

  if (signedIn) {
    return <AppShell />
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <PublicHeader />
      <DisclaimerBanner />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 md:py-8">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
