import { createContext, useContext, useEffect, useMemo, type ReactNode } from 'react'
import { useLandingTheme, type LandingTheme } from '@/components/landing/theme'

type ThemeValue = {
  theme: LandingTheme
  toggleTheme: () => void
}

const ThemeContext = createContext<ThemeValue | null>(null)

/**
 * One palette for the whole product. The attribute on <html> switches both the
 * landing variables and the app-shell tokens that are mapped onto them.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const { theme, toggleTheme } = useLandingTheme()

  useEffect(() => {
    const root = document.documentElement
    root.dataset.landingTheme = theme
    root.style.colorScheme = theme
  }, [theme])

  const value = useMemo(() => ({ theme, toggleTheme }), [theme, toggleTheme])
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider')
  return ctx
}
