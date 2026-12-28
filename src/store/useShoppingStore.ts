import { randomUUID } from 'expo-crypto'
import { useMemo } from 'react'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { useShallow } from 'zustand/react/shallow'
import type { Recipe } from '@/types/Recipe'
import type { ShoppingItem } from '@/types/ShoppingItem'
import { mergeIngredients, toShoppingLine, type ShoppingLine } from '@/utils/mergeIngredients'
import { scaleQuantity } from '@/utils/scaleQuantity'
import { getCurrentUserId, useAuthStore } from './useAuthStore'
import { zustandStorage } from './storage'
import { EMPTY_LIST, removeUser, updateUserList, type ByUser } from './userData'

type ShoppingState = {
  byUser: ByUser<ShoppingItem[]>
}

type ShoppingActions = {
  addFromRecipe: (recipe: Recipe, servings: number) => void
  // Plusieurs ids : une ligne fusionnée coche tous ses articles d'un coup.
  setItemsChecked: (itemIds: readonly string[], checked: boolean) => void
  removeChecked: () => void
  clear: () => void
  clearUser: (userId: string) => void
}

export type ShoppingStore = ShoppingState & ShoppingActions

export const useShoppingStore = create<ShoppingStore>()(
  persist(
    (set) => {
      // Applique une modification à la liste de l'utilisateur connecté uniquement.
      const updateMine = (update: (items: ShoppingItem[]) => ShoppingItem[]) => {
        const userId = getCurrentUserId()
        if (!userId) return
        set((state) => ({ byUser: updateUserList(state.byUser, userId, update) }))
      }

      return {
        byUser: {},

        // Si la recette est déjà dans la liste, ses articles sont remplacés
        // (ex. on passe de 2 à 4 personnes) au lieu d'être dupliqués.
        addFromRecipe: (recipe, servings) =>
          updateMine((items) => {
            const newItems: ShoppingItem[] = recipe.ingredients.map((ingredient) => ({
              id: randomUUID(),
              recipeId: recipe.id,
              recipeTitle: recipe.title,
              name: ingredient.name,
              unit: ingredient.unit,
              quantity: scaleQuantity(ingredient.quantity, recipe.servings, servings),
              checked: false,
            }))
            return [...items.filter((item) => item.recipeId !== recipe.id), ...newItems]
          }),

        setItemsChecked: (itemIds, checked) =>
          updateMine((items) => items.map((item) => (itemIds.includes(item.id) ? { ...item, checked } : item))),

        removeChecked: () => updateMine((items) => items.filter((item) => !item.checked)),

        clear: () => updateMine(() => []),

        clearUser: (userId) => set((state) => ({ byUser: removeUser(state.byUser, userId) })),
      }
    },
    { name: 'shopping-store', storage: zustandStorage },
  ),
)

// ── Sélecteurs ───────────────────────────────────────────────────────────────

export function useShoppingItems(): readonly ShoppingItem[] {
  const userId = useAuthStore((state) => state.currentUserId)
  return useShoppingStore((state) => (userId ? (state.byUser[userId] ?? EMPTY_LIST) : EMPTY_LIST))
}

// Valeur dérivée n°1 : compteur « x / y articles achetés ».
// Le sélecteur renvoie un NOUVEL objet à chaque appel : useShallow compare
// ses champs un par un, pour ne re-rendre que si purchased ou total change.
export function usePurchasedCount(): { purchased: number; total: number } {
  const userId = useAuthStore((state) => state.currentUserId)
  return useShoppingStore(
    useShallow((state) => {
      const items = userId ? (state.byUser[userId] ?? EMPTY_LIST) : EMPTY_LIST
      return { purchased: items.filter((item) => item.checked).length, total: items.length }
    }),
  )
}

export type ShoppingSection = { recipeId: string; title: string; data: ShoppingLine[] }

// Regroupement par recette pour la SectionList (reduce + Object.values).
export function useShoppingSections(): ShoppingSection[] {
  const items = useShoppingItems()
  return useMemo(() => {
    const groups = items.reduce<Record<string, ShoppingSection>>((acc, item) => {
      const section = acc[item.recipeId] ?? { recipeId: item.recipeId, title: item.recipeTitle, data: [] }
      section.data.push(toShoppingLine(item))
      acc[item.recipeId] = section
      return acc
    }, {})
    return Object.values(groups)
  }, [items])
}

// Bonus : une seule section où les ingrédients identiques sont additionnés.
export function useMergedShoppingSections(): ShoppingSection[] {
  const items = useShoppingItems()
  return useMemo(() => [{ recipeId: 'merged', title: 'Toutes les recettes', data: mergeIngredients(items) }], [items])
}
