import AsyncStorage from '@react-native-async-storage/async-storage'
import { createJSONStorage, type StateStorage } from 'zustand/middleware'
import type { ThemeMode } from '@/theme/colors'

const asyncStorageAdapter: StateStorage = {
  getItem: async (name) => {
    const value = await AsyncStorage.getItem(name)
    return value ?? null
  },
  setItem: async (name, value) => {
    await AsyncStorage.setItem(name, value)
  },
  removeItem: async (name) => {
    await AsyncStorage.removeItem(name)
  },
}

export const zustandStorage = createJSONStorage(() => asyncStorageAdapter)

const THEME_KEY = 'theme-mode'

export async function readThemeMode(): Promise<ThemeMode | null> {
  try {
    const value = await AsyncStorage.getItem(THEME_KEY)
    return value === 'light' || value === 'dark' ? value : null
  } catch {
    return null
  }
}

export async function writeThemeMode(mode: ThemeMode): Promise<void> {
  try {
    await AsyncStorage.setItem(THEME_KEY, mode)
  } catch {}
}
