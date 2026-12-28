import { createMMKV } from 'react-native-mmkv'
import { createJSONStorage, type StateStorage } from 'zustand/middleware'
import type { ThemeMode } from '@/theme/colors'

// Seul fichier qui connaît MMKV : les stores passent par `zustandStorage`,
// les écrans passent par les stores.
const storage = createMMKV({ id: 'cooknote' })

// Adaptateur MMKV -> interface attendue par le middleware persist.
// MMKV est synchrone : pas de Promise, les stores sont relus dès leur création.
const mmkvAdapter: StateStorage = {
  getItem: (name) => storage.getString(name) ?? null,
  setItem: (name, value) => storage.set(name, value),
  removeItem: (name) => {
    storage.remove(name)
  },
}

export const zustandStorage = createJSONStorage(() => mmkvAdapter)

const THEME_KEY = 'theme-mode'

export function readThemeMode(): ThemeMode | null {
  const value = storage.getString(THEME_KEY)
  return value === 'light' || value === 'dark' ? value : null
}

export function writeThemeMode(mode: ThemeMode): void {
  storage.set(THEME_KEY, mode)
}
