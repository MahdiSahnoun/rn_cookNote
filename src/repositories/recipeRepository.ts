import recipesJson from '@/assets/data/recipes.json'
import type { Category, Recipe } from '@/types/Recipe'
import { isRecipe } from '@/utils/guards'
import { matchesSearch } from '@/utils/search'

// ─────────────────────────────────────────────────────────────────────────────
// Repository : SEUL point d'accès au catalogue JSON.
//
// Pourquoi des Promises alors que les données sont locales ?
// 1. Les écrans et les stores ne savent pas d'où viennent les données :
//    demain on peut remplacer le JSON par une API sans toucher à l'interface.
// 2. Le délai simulé (300 à 800 ms) oblige à gérer de vrais états
//    "chargement / erreur / vide", comme avec un serveur.
// ─────────────────────────────────────────────────────────────────────────────

export class RecipeNotFoundError extends Error {
  readonly recipeId: string

  constructor(recipeId: string) {
    super(`Aucune recette ne correspond à l'identifiant « ${recipeId} ».`)
    this.name = 'RecipeNotFoundError'
    this.recipeId = recipeId
    // Garantit que "instanceof RecipeNotFoundError" fonctionne après transpilation.
    Object.setPrototypeOf(this, RecipeNotFoundError.prototype)
  }
}

export class SimulatedNetworkError extends Error {
  constructor() {
    super('Erreur simulée : impossible de récupérer les recettes.')
    this.name = 'SimulatedNetworkError'
    Object.setPrototypeOf(this, SimulatedNetworkError.prototype)
  }
}

// Validation du JSON une seule fois, au chargement du module.
const rawRecipes: unknown[] = Array.isArray(recipesJson) ? recipesJson : []
const catalog: readonly Recipe[] = rawRecipes.filter(isRecipe)

if (__DEV__ && catalog.length !== rawRecipes.length) {
  console.warn(`[recipeRepository] ${rawRecipes.length - catalog.length} recette(s) invalide(s) ignorée(s).`)
}

// Réglage « Simuler des erreurs » (activé depuis le Profil, via useRecipesStore).
let simulateErrors = false
let requestCount = 0

export function setSimulateErrors(enabled: boolean): void {
  simulateErrors = enabled
  requestCount = 0
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

// Toutes les fonctions passent par ici : délai aléatoire + échec 1 fois sur 3 si le mode est actif.
async function simulateRequest<T>(getResult: () => T): Promise<T> {
  await wait(300 + Math.random() * 500)
  requestCount += 1
  if (simulateErrors && requestCount % 3 === 0) {
    throw new SimulatedNetworkError()
  }
  return getResult()
}

export const recipeRepository = {
  getAll(): Promise<Recipe[]> {
    return simulateRequest(() => [...catalog])
  },

  getById(id: string): Promise<Recipe> {
    return simulateRequest(() => {
      const recipe = catalog.find((item) => item.id === id)
      if (!recipe) throw new RecipeNotFoundError(id)
      return recipe
    })
  },

  getByCategory(category: Category): Promise<Recipe[]> {
    return simulateRequest(() => catalog.filter((recipe) => recipe.category === category))
  },

  search(text: string): Promise<Recipe[]> {
    return simulateRequest(() => catalog.filter((recipe) => matchesSearch(recipe, text)))
  },

  // excludeId : recette déjà affichée, pour que « Une autre » en change toujours.
  getRandom(excludeId?: string): Promise<Recipe> {
    return simulateRequest(() => {
      const candidates = catalog.filter((item) => item.id !== excludeId)
      const recipe = candidates[Math.floor(Math.random() * candidates.length)]
      if (!recipe) throw new Error('Le catalogue est vide.')
      return recipe
    })
  },
}
