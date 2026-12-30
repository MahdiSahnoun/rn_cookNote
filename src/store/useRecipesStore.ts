import { randomUUID } from 'expo-crypto'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { recipeRepository, setSimulateErrors as configureRepository } from '@/repositories/recipeRepository'
import { matchesSearch } from '@/utils/search'
import type { Category, Recipe, RecipeInput } from '@/types/Recipe'
import type { AsyncStatus } from '@/types/Status'
import { deletePhoto } from '@/utils/photoStorage'
import { recipeSignature } from '@/utils/recipeTransfer'
import { getCurrentUserId, useAuthStore } from './useAuthStore'
import { zustandStorage } from './storage'
import { EMPTY_LIST, removeUser, updateUserList, type ByUser } from './userData'

type RecipesState = {
  // Catalogue (lecture seule, vient du repository, non persisté)
  catalog: Recipe[]
  status: AsyncStatus
  error: string | null
  // Recette du jour
  dailyRecipe: Recipe | null
  dailyStatus: AsyncStatus
  dailyError: string | null
  // Recettes personnelles, séparées par utilisateur (persistées)
  customByUser: ByUser<Recipe[]>
  // Réglage de développement « Simuler des erreurs » (persisté)
  simulateErrors: boolean
}

type RecipesActions = {
  loadCatalog: () => Promise<void>
  drawDailyRecipe: () => Promise<void>
  searchRecipes: (text: string) => Promise<Recipe[]>
  getRecipesByCategory: (category: Category) => Promise<Recipe[]>
  getRecipeById: (id: string) => Promise<Recipe>
  addRecipe: (input: RecipeInput) => Recipe | null
  // Ajoute les recettes absentes et renvoie celles réellement ajoutées.
  importRecipes: (inputs: readonly RecipeInput[]) => Recipe[]
  updateRecipe: (id: string, input: RecipeInput) => void
  deleteRecipe: (id: string) => void
  setSimulateErrors: (enabled: boolean) => void
  clearUser: (userId: string) => void
}

export type RecipesStore = RecipesState & RecipesActions

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Une erreur inattendue est survenue.'
}

export const useRecipesStore = create<RecipesStore>()(
  persist(
    (set, get) => {
      const myRecipes = (): Recipe[] => {
        const userId = getCurrentUserId()
        return userId ? (get().customByUser[userId] ?? []) : []
      }

      return {
        catalog: [],
        status: 'idle',
        error: null,
        dailyRecipe: null,
        dailyStatus: 'idle',
        dailyError: null,
        customByUser: {},
        simulateErrors: false,

        // Action asynchrone avec status : l'écran affiche chargement / erreur / Réessayer.
        // "Réessayer" rappelle simplement loadCatalog().
        loadCatalog: async () => {
          set({ status: 'loading', error: null })
          try {
            const catalog = await recipeRepository.getAll()
            set({ catalog, status: 'success' })
          } catch (error) {
            set({ status: 'error', error: errorMessage(error) })
          }
        },

        drawDailyRecipe: async () => {
          set({ dailyStatus: 'loading', dailyError: null })
          try {
            const recipe = await recipeRepository.getRandom(get().dailyRecipe?.id)
            set({ dailyRecipe: recipe, dailyStatus: 'success' })
          } catch (error) {
            set({ dailyStatus: 'error', dailyError: errorMessage(error) })
          }
        },

        // Les recherches renvoient leur résultat : chaque écran garde son propre
        // état de chargement (voir le hook useAsync), sinon deux écrans ouverts
        // en même temps se marcheraient dessus dans le store.
        searchRecipes: async (text) => {
          const fromCatalog = await recipeRepository.search(text)
          const mine = myRecipes().filter((recipe) => matchesSearch(recipe, text))
          return [...mine, ...fromCatalog]
        },

        getRecipesByCategory: async (category) => {
          const fromCatalog = await recipeRepository.getByCategory(category)
          const mine = myRecipes().filter((recipe) => recipe.category === category)
          return [...mine, ...fromCatalog]
        },

        // Recette perso d'abord (synchrone), sinon catalogue (peut lever RecipeNotFoundError).
        getRecipeById: async (id) => {
          const mine = myRecipes().find((recipe) => recipe.id === id)
          return mine ?? recipeRepository.getById(id)
        },

        addRecipe: (input) => {
          const userId = getCurrentUserId()
          if (!userId) return null
          const recipe: Recipe = { ...input, id: `u-${randomUUID()}` }
          set((state) => ({ customByUser: updateUserList(state.customByUser, userId, (list) => [recipe, ...list]) }))
          return recipe
        },

        importRecipes: (inputs) => {
          const userId = getCurrentUserId()
          if (!userId) return []
          const known = new Set(myRecipes().map(recipeSignature))
          const added: Recipe[] = []
          for (const input of inputs) {
            const signature = recipeSignature(input)
            if (known.has(signature)) continue
            known.add(signature)
            added.push({ ...input, id: `u-${randomUUID()}` })
          }
          set((state) => ({ customByUser: updateUserList(state.customByUser, userId, (list) => [...added, ...list]) }))
          return added
        },

        updateRecipe: (id, input) => {
          const userId = getCurrentUserId()
          if (!userId) return
          set((state) => ({
            customByUser: updateUserList(state.customByUser, userId, (list) =>
              list.map((recipe) => {
                if (recipe.id !== id) return recipe
                // L'ancienne photo est supprimée si elle a été remplacée.
                if (recipe.image && recipe.image !== input.image) deletePhoto(recipe.image)
                return { ...input, id }
              }),
            ),
          }))
        },

        deleteRecipe: (id) => {
          const userId = getCurrentUserId()
          if (!userId) return
          deletePhoto(myRecipes().find((recipe) => recipe.id === id)?.image)
          set((state) => ({
            customByUser: updateUserList(state.customByUser, userId, (list) => list.filter((recipe) => recipe.id !== id)),
          }))
        },

        setSimulateErrors: (enabled) => {
          configureRepository(enabled)
          set({ simulateErrors: enabled })
        },

        clearUser: (userId) => {
          get().customByUser[userId]?.forEach((recipe) => deletePhoto(recipe.image))
          set((state) => ({ customByUser: removeUser(state.customByUser, userId) }))
        },
      }
    },
    {
      name: 'recipes-store',
      storage: zustandStorage,
      partialize: (state) => ({ customByUser: state.customByUser, simulateErrors: state.simulateErrors }),
      // Après réhydratation, on transmet le réglage sauvegardé au repository.
      onRehydrateStorage: () => (state) => {
        if (state) configureRepository(state.simulateErrors)
      },
    },
  ),
)

// ── Sélecteurs ───────────────────────────────────────────────────────────────

export function useMyRecipes(): readonly Recipe[] {
  const userId = useAuthStore((state) => state.currentUserId)
  return useRecipesStore((state) => (userId ? (state.customByUser[userId] ?? EMPTY_LIST) : EMPTY_LIST))
}
