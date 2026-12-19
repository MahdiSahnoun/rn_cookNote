import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { getCurrentUserId, useAuthStore } from './useAuthStore'
import { zustandStorage } from './storage'
import { EMPTY_LIST, removeUser, updateUserList, type ByUser } from './userData'

type FavoritesState = {
  // userId -> liste d'identifiants de recettes
  byUser: ByUser<string[]>
}

type FavoritesActions = {
  toggleFavorite: (recipeId: string) => void
  removeFavorite: (recipeId: string) => void
  clearUser: (userId: string) => void
}

export type FavoritesStore = FavoritesState & FavoritesActions

export const useFavoritesStore = create<FavoritesStore>()(
  persist(
    (set) => ({
      byUser: {},

      toggleFavorite: (recipeId) => {
        const userId = getCurrentUserId()
        if (!userId) return
        set((state) => ({
          byUser: updateUserList(state.byUser, userId, (ids) =>
            ids.includes(recipeId) ? ids.filter((id) => id !== recipeId) : [recipeId, ...ids],
          ),
        }))
      },

      removeFavorite: (recipeId) => {
        const userId = getCurrentUserId()
        if (!userId) return
        set((state) => ({ byUser: updateUserList(state.byUser, userId, (ids) => ids.filter((id) => id !== recipeId)) }))
      },

      clearUser: (userId) => set((state) => ({ byUser: removeUser(state.byUser, userId) })),
    }),
    { name: 'favorites-store', storage: zustandStorage },
  ),
)

// ── Sélecteurs ───────────────────────────────────────────────────────────────

export function useFavoriteIds(): readonly string[] {
  const userId = useAuthStore((state) => state.currentUserId)
  return useFavoritesStore((state) => (userId ? (state.byUser[userId] ?? EMPTY_LIST) : EMPTY_LIST))
}

// Renvoie un booléen : le composant ne se re-rend que si CE favori change.
export function useIsFavorite(recipeId: string): boolean {
  const userId = useAuthStore((state) => state.currentUserId)
  return useFavoritesStore((state) => (userId ? (state.byUser[userId]?.includes(recipeId) ?? false) : false))
}
