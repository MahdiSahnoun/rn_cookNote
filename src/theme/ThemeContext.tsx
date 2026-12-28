import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { readThemeMode, writeThemeMode } from '@/store/storage'
import { darkColors, lightColors, type ThemeColors, type ThemeMode } from './colors'

type ThemeContextValue = {
  mode: ThemeMode
  isDark: boolean
  colors: ThemeColors
  toggleTheme: () => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

export function ThemeProvider({ children }: { children: ReactNode }) {
  // Lecture synchrone dans MMKV : le bon thème est appliqué dès le premier affichage.
  const [mode, setMode] = useState<ThemeMode>(() => readThemeMode() ?? 'light')

  const toggleTheme = useCallback(() => {
    setMode((current) => {
      const next: ThemeMode = current === 'light' ? 'dark' : 'light'
      writeThemeMode(next)
      return next
    })
  }, [])

  const value = useMemo<ThemeContextValue>(
    () => ({ mode, isDark: mode === 'dark', colors: mode === 'dark' ? darkColors : lightColors, toggleTheme }),
    [mode, toggleTheme],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext)
  if (!context) throw new Error('useTheme doit être utilisé dans un ThemeProvider')
  return context
}
