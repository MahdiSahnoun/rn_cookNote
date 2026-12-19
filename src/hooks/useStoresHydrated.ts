import { useEffect, useState } from 'react'
import { useAuthStore } from '@/store/useAuthStore'
import { useFavoritesStore } from '@/store/useFavoritesStore'
import { useJournalStore } from '@/store/useJournalStore'
import { useRecipesStore } from '@/store/useRecipesStore'
import { useShoppingStore } from '@/store/useShoppingStore'

// Les 5 stores persistés. Chacun expose `persist.hasHydrated()` et
// `persist.onFinishHydration()` grâce au middleware persist.
const persistedStores = [useAuthStore, useRecipesStore, useFavoritesStore, useShoppingStore, useJournalStore]

function allHydrated(): boolean {
  return persistedStores.every((store) => store.persist.hasHydrated())
}

// Renvoie true quand TOUS les stores ont relu leurs données dans MMKV.
// Tant que c'est false, on garde l'écran de démarrage (splash) affiché :
// sinon l'app afficherait brièvement l'écran de connexion à un utilisateur
// déjà connecté, avant que la session ne soit relue.
export function useStoresHydrated(): boolean {
  const [hydrated, setHydrated] = useState(allHydrated)

  useEffect(() => {
    if (hydrated) return
    const check = () => setHydrated(allHydrated())
    const unsubscribes = persistedStores.map((store) => store.persist.onFinishHydration(check))
    check() // au cas où l'hydratation s'est terminée avant l'abonnement
    return () => unsubscribes.forEach((unsubscribe) => unsubscribe())
  }, [hydrated])

  return hydrated
}
