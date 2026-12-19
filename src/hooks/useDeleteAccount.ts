import { useCallback } from 'react'
import { useAuthStore } from '@/store/useAuthStore'
import { useFavoritesStore } from '@/store/useFavoritesStore'
import { useJournalStore } from '@/store/useJournalStore'
import { useRecipesStore } from '@/store/useRecipesStore'
import { useShoppingStore } from '@/store/useShoppingStore'

// Bonus : suppression du compte ET de toutes ses données (et photos).
// Ce hook orchestre plusieurs stores, pour éviter qu'un store dépende des autres.
export function useDeleteAccount(): () => void {
  return useCallback(() => {
    const userId = useAuthStore.getState().currentUserId
    if (!userId) return
    useFavoritesStore.getState().clearUser(userId)
    useShoppingStore.getState().clearUser(userId)
    useJournalStore.getState().clearUser(userId)
    useRecipesStore.getState().clearUser(userId)
    useAuthStore.getState().removeCurrentUser()
  }, [])
}
