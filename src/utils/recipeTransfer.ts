import type { Recipe, RecipeInput } from '@/types/Recipe'
import { isRecipe } from './guards'

// Export / import des recettes en JSON (fichier ou QR code).
// Les photos ne sont pas transférées : `image` est un nom de fichier local, il
// ne désigne rien sur un autre téléphone.

const FORMAT = 'cooknote-recipes'
const VERSION = 1

// Garde uniquement les champs connus, sans id ni photo : une donnée importée
// peut contenir n'importe quelle propriété en plus.
function toTransferable(recipe: RecipeInput): RecipeInput {
  return {
    title: recipe.title,
    category: recipe.category,
    difficulty: recipe.difficulty,
    durationMin: recipe.durationMin,
    servings: recipe.servings,
    image: '',
    ingredients: recipe.ingredients.map(({ name, quantity, unit }) => ({ name, quantity, unit })),
    steps: [...recipe.steps],
  }
}

// Réutilise la garde isRecipe : l'id et l'image sont remplacés à l'import.
export function parseRecipeInput(value: unknown): RecipeInput | null {
  if (typeof value !== 'object' || value === null) return null
  const candidate: unknown = { ...value, id: 'import', image: '' }
  return isRecipe(candidate) && Number.isInteger(candidate.servings) ? toTransferable(candidate) : null
}

// Deux recettes de même contenu ont la même signature : évite les doublons à l'import.
export function recipeSignature(recipe: RecipeInput): string {
  return JSON.stringify(toTransferable(recipe))
}

export function serializeRecipes(recipes: readonly Recipe[]): string {
  return JSON.stringify({ format: FORMAT, version: VERSION, recipes: recipes.map(toTransferable) }, null, 2)
}

export class InvalidRecipeFileError extends Error {
  constructor() {
    super("Ce fichier n'est pas un export de recettes CookNote.")
    this.name = 'InvalidRecipeFileError'
    Object.setPrototypeOf(this, InvalidRecipeFileError.prototype)
  }
}

export type ParsedRecipes = { recipes: RecipeInput[]; invalidCount: number }

export function parseRecipesFile(text: string): ParsedRecipes {
  let content: unknown
  try {
    content = JSON.parse(text)
  } catch {
    throw new InvalidRecipeFileError()
  }
  if (typeof content !== 'object' || content === null || !('format' in content) || !('version' in content) || !('recipes' in content)) {
    throw new InvalidRecipeFileError()
  }
  if (content.format !== FORMAT || content.version !== VERSION || !Array.isArray(content.recipes)) throw new InvalidRecipeFileError()

  const values: unknown[] = content.recipes
  const recipes = values.map(parseRecipeInput).filter((recipe): recipe is RecipeInput => recipe !== null)
  return { recipes, invalidCount: values.length - recipes.length }
}
