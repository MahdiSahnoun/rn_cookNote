import { CATEGORIES, DIFFICULTIES, type Category, type Difficulty, type Ingredient, type Recipe } from '@/types/Recipe'

// Pourquoi des gardes de type alors qu'on a écrit le JSON nous-mêmes ?
// Parce que TypeScript ne vérifie rien à l'exécution : un JSON importé est
// une donnée externe. Une faute de frappe ("dessrt") ou une quantité "200"
// en texte casserait l'app plus loin. On valide une fois, à l'entrée.

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

function isPositiveNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0
}

export function isCategory(value: unknown): value is Category {
  return CATEGORIES.some((category) => category === value)
}

export function isDifficulty(value: unknown): value is Difficulty {
  return DIFFICULTIES.some((difficulty) => difficulty === value)
}

export function isIngredient(value: unknown): value is Ingredient {
  return (
    isObject(value) &&
    isNonEmptyString(value.name) &&
    isPositiveNumber(value.quantity) &&
    typeof value.unit === 'string'
  )
}

export function isRecipe(value: unknown): value is Recipe {
  return (
    isObject(value) &&
    isNonEmptyString(value.id) &&
    isNonEmptyString(value.title) &&
    isCategory(value.category) &&
    isDifficulty(value.difficulty) &&
    isPositiveNumber(value.durationMin) &&
    isPositiveNumber(value.servings) &&
    typeof value.image === 'string' &&
    Array.isArray(value.ingredients) &&
    value.ingredients.length > 0 &&
    value.ingredients.every(isIngredient) &&
    Array.isArray(value.steps) &&
    value.steps.length > 0 &&
    value.steps.every(isNonEmptyString)
  )
}
