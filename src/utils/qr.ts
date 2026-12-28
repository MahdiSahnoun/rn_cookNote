import type { Recipe, RecipeInput } from '@/types/Recipe'
import { parseRecipeInput } from './recipeTransfer'

// Format attendu : cooknote://recipe/r-001
const RECIPE_QR_REGEX = /^cooknote:\/\/recipe\/([A-Za-z0-9-]+)$/

// Recette personnelle : son id n'existe que sur le téléphone de son auteur.
// Le QR code contient donc la recette entière : cooknote://import/{...json...}
const SHARED_QR_PREFIX = 'cooknote://import/'

// Au-delà, le QR code devient trop dense pour être scanné sur un écran.
export const MAX_QR_LENGTH = 1500

// Renvoie l'identifiant de recette, ou null si le QR code n'est pas un QR CookNote.
export function parseRecipeQrCode(value: string): string | null {
  const match = RECIPE_QR_REGEX.exec(value.trim())
  return match?.[1] ?? null
}

export function buildCatalogQrCode(recipeId: string): string {
  return `cooknote://recipe/${recipeId}`
}

// Renvoie null si la recette est trop longue pour un QR code.
export function buildSharedQrCode(recipe: Recipe): string | null {
  const { title, category, difficulty, durationMin, servings, ingredients, steps } = recipe
  const json = JSON.stringify({ title, category, difficulty, durationMin, servings, ingredients, steps })
  // Accents écrits \u00e9 : le QR code reste en ASCII, sans ambiguïté d'encodage
  // entre lecteurs. JSON.parse les décode tout seul.
  const ascii = json.replace(/[^\x20-\x7e]/g, (char) => `\\u${char.charCodeAt(0).toString(16).padStart(4, '0')}`)
  const code = SHARED_QR_PREFIX + ascii
  return code.length <= MAX_QR_LENGTH ? code : null
}

// Un QR code vient de l'extérieur : son contenu est validé comme un fichier importé.
export function parseSharedQrCode(value: string): RecipeInput | null {
  const text = value.trim()
  if (!text.startsWith(SHARED_QR_PREFIX)) return null
  try {
    return parseRecipeInput(JSON.parse(text.slice(SHARED_QR_PREFIX.length)))
  } catch {
    return null
  }
}
