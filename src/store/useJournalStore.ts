import { randomUUID } from 'expo-crypto'
import { useMemo } from 'react'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { JournalEntry, JournalEntryInput } from '@/types/JournalEntry'
import { deletePhoto } from '@/utils/photoStorage'
import { getCurrentUserId, useAuthStore } from './useAuthStore'
import { zustandStorage } from './storage'
import { EMPTY_LIST, removeUser, updateUserList, type ByUser } from './userData'

type JournalState = {
  byUser: ByUser<JournalEntry[]>
}

type JournalActions = {
  addEntry: (input: JournalEntryInput) => void
  updateEntry: (id: string, input: JournalEntryInput) => void
  deleteEntry: (id: string) => void
  clearUser: (userId: string) => void
}

export type JournalStore = JournalState & JournalActions

export const useJournalStore = create<JournalStore>()(
  persist(
    (set, get) => {
      const updateMine = (update: (entries: JournalEntry[]) => JournalEntry[]) => {
        const userId = getCurrentUserId()
        if (!userId) return
        set((state) => ({ byUser: updateUserList(state.byUser, userId, update) }))
      }

      return {
        byUser: {},

        addEntry: (input) => updateMine((entries) => [{ ...input, id: randomUUID() }, ...entries]),

        updateEntry: (id, input) =>
          updateMine((entries) =>
            entries.map((entry) => {
              if (entry.id !== id) return entry
              if (entry.photo && entry.photo !== input.photo) deletePhoto(entry.photo)
              return { ...input, id }
            }),
          ),

        deleteEntry: (id) => {
          const userId = getCurrentUserId()
          const entry = userId ? get().byUser[userId]?.find((item) => item.id === id) : undefined
          deletePhoto(entry?.photo)
          updateMine((entries) => entries.filter((item) => item.id !== id))
        },

        clearUser: (userId) => {
          get().byUser[userId]?.forEach((entry) => deletePhoto(entry.photo))
          set((state) => ({ byUser: removeUser(state.byUser, userId) }))
        },
      }
    },
    { name: 'journal-store', storage: zustandStorage },
  ),
)

// ── Sélecteurs ───────────────────────────────────────────────────────────────

function useMyEntries(): readonly JournalEntry[] {
  const userId = useAuthStore((state) => state.currentUserId)
  return useJournalStore((state) => (userId ? (state.byUser[userId] ?? EMPTY_LIST) : EMPTY_LIST))
}

// Entrées triées de la plus récente à la plus ancienne (copie avant sort : on ne modifie jamais le state).
export function useJournalEntries(): JournalEntry[] {
  const entries = useMyEntries()
  return useMemo(() => [...entries].sort((a, b) => b.date.localeCompare(a.date)), [entries])
}

export function useJournalEntry(id: string | undefined): JournalEntry | undefined {
  const entries = useMyEntries()
  return entries.find((entry) => entry.id === id)
}

// Valeur dérivée n°2 : note moyenne du carnet (0 si aucune entrée).
// Le sélecteur renvoie un nombre (valeur primitive) : pas besoin de useShallow.
export function useAverageRating(): number {
  const userId = useAuthStore((state) => state.currentUserId)
  return useJournalStore((state) => {
    const entries = userId ? (state.byUser[userId] ?? EMPTY_LIST) : EMPTY_LIST
    if (entries.length === 0) return 0
    const sum = entries.reduce((total, entry) => total + entry.rating, 0)
    return Math.round((sum / entries.length) * 10) / 10
  })
}
