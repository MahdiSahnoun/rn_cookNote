// Types métier des recettes.
// Les unions (Category, Difficulty) sont la source de vérité :
// ajouter une valeur ici fait apparaître des erreurs TypeScript partout
// où un Record<Category, ...> doit être complété (ex. CATEGORY_LABELS).

export type Category = 'entree' | 'plat' | 'dessert' | 'boisson' | 'snack'

export type Difficulty = 'facile' | 'moyen' | 'difficile'

export const CATEGORIES: readonly Category[] = ['entree', 'plat', 'dessert', 'boisson', 'snack']

export const DIFFICULTIES: readonly Difficulty[] = ['facile', 'moyen', 'difficile']

export const CATEGORY_LABELS: Record<Category, string> = {
  entree: 'Entrées',
  plat: 'Plats',
  dessert: 'Desserts',
  boisson: 'Boissons',
  snack: 'Snacks',
}

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  facile: 'Facile',
  moyen: 'Moyen',
  difficile: 'Difficile',
}

export type Ingredient = {
  name: string
  quantity: number
  unit: string
}

export type Recipe = {
  id: string
  title: string
  category: Category
  difficulty: Difficulty
  durationMin: number
  servings: number
  // Catalogue : nom du fichier dans assets/images/recipes.
  // Recette personnelle : nom du fichier copié dans le dossier documents (ou '' si pas de photo).
  image: string
  ingredients: Ingredient[]
  steps: string[]
}

// Données saisies dans le formulaire : l'id est généré par le store.
export type RecipeInput = Omit<Recipe, 'id'>
