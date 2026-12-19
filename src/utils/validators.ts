import type { LoginInput, RegisterInput } from '@/types/User'

// Un validateur renvoie un objet d'erreurs : champ -> message.
// Un objet vide signifie que le formulaire est valide.
export type FormErrors<T> = Partial<Record<keyof T, string>>

export const MIN_PASSWORD_LENGTH = 8

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

export function validateRegister(input: RegisterInput): FormErrors<RegisterInput> {
  const errors: FormErrors<RegisterInput> = {}
  if (input.name.trim().length < 2) errors.name = 'Le nom doit contenir au moins 2 caractères.'
  if (!EMAIL_REGEX.test(normalizeEmail(input.email))) errors.email = 'Adresse email invalide.'
  if (input.password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `Le mot de passe doit contenir au moins ${MIN_PASSWORD_LENGTH} caractères.`
  }
  if (input.confirmPassword !== input.password) errors.confirmPassword = 'Les mots de passe ne correspondent pas.'
  return errors
}

export function validateLogin(input: LoginInput): FormErrors<LoginInput> {
  const errors: FormErrors<LoginInput> = {}
  if (!input.email.trim()) errors.email = 'Email requis.'
  if (!input.password) errors.password = 'Mot de passe requis.'
  return errors
}

// Le formulaire de recette manipule des chaînes (TextInput),
// on les convertit en nombres seulement après validation.
export type IngredientDraft = { key: string; name: string; quantity: string; unit: string }
export type StepDraft = { key: string; text: string }

export type RecipeDraft = {
  title: string
  durationMin: string
  servings: string
  ingredients: IngredientDraft[]
  steps: StepDraft[]
}

export type RecipeDraftErrors = {
  title?: string
  durationMin?: string
  servings?: string
  ingredients?: string
  steps?: string
}

export function parsePositiveNumber(text: string): number | null {
  const value = Number(text.replace(',', '.'))
  return Number.isFinite(value) && value > 0 ? value : null
}

export function validateRecipeDraft(draft: RecipeDraft): RecipeDraftErrors {
  const errors: RecipeDraftErrors = {}
  if (!draft.title.trim()) errors.title = 'Le titre est obligatoire.'
  if (parsePositiveNumber(draft.durationMin) === null) errors.durationMin = 'Durée invalide.'
  const servings = parsePositiveNumber(draft.servings)
  if (servings === null || !Number.isInteger(servings)) errors.servings = 'Nombre de personnes invalide.'

  const filledIngredients = draft.ingredients.filter((item) => item.name.trim())
  if (filledIngredients.length === 0) {
    errors.ingredients = 'Ajoutez au moins un ingrédient.'
  } else if (filledIngredients.some((item) => parsePositiveNumber(item.quantity) === null)) {
    errors.ingredients = 'Chaque quantité doit être un nombre supérieur à 0.'
  }

  if (!draft.steps.some((step) => step.text.trim())) errors.steps = 'Ajoutez au moins une étape.'
  return errors
}

export function hasErrors(errors: object): boolean {
  return Object.values(errors).some(Boolean)
}
