import type { Recipe } from '@/types/Recipe'

// Recherche insensible à la casse et aux accents ("creme" trouve "crème").
export function normalize(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()
}

// Une recette correspond si la recherche apparaît dans son titre OU dans un ingrédient.
export function matchesSearch(recipe: Recipe, text: string): boolean {
  const query = normalize(text)
  if (!query) return true
  return (
    normalize(recipe.title).includes(query) ||
    recipe.ingredients.some((ingredient) => normalize(ingredient.name).includes(query))
  )
}
