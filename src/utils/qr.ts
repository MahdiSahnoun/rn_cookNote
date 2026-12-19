// Format attendu : cooknote://recipe/r-001
const RECIPE_QR_REGEX = /^cooknote:\/\/recipe\/([A-Za-z0-9-]+)$/

// Renvoie l'identifiant de recette, ou null si le QR code n'est pas un QR CookNote.
export function parseRecipeQrCode(value: string): string | null {
  const match = RECIPE_QR_REGEX.exec(value.trim())
  return match?.[1] ?? null
}
