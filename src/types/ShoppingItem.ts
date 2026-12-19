import type { Ingredient } from './Recipe'

export type ShoppingItem = Ingredient & {
  id: string
  recipeId: string
  recipeTitle: string
  checked: boolean
}
