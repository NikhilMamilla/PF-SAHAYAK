import { useCallback, useEffect, useState } from 'react'

export type LandingTheme = 'light' | 'dark'

// v2: the previous key could hold an auto-detected 'dark' from the OS preference.
const STORAGE_KEY = 'pf-sahayak-landing-theme-v2'

/** Flat equivalents of --land-bg, for painting before the landing page mounts. */
export const LANDING_BASE_BG: Record<LandingTheme, string> = {
  light: '#F9F5EF',
  dark: '#131019',
}

/** Light is the default everywhere; dark is opt-in and remembered. */
export function readStoredLandingTheme(): LandingTheme {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored === 'dark') return 'dark'
  } catch {
    /* private mode */
  }
  return 'light'
}

export function useLandingTheme() {
  const [theme, setTheme] = useState<LandingTheme>(readStoredLandingTheme)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, theme)
    } catch {
      /* private mode */
    }
  }, [theme])

  const toggleTheme = useCallback(() => {
    setTheme((current) => (current === 'dark' ? 'light' : 'dark'))
  }, [])

  return { theme, toggleTheme }
}
