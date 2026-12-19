// Tests unitaires (bonus X4) : lancés avec `npm test` (runner natif de Node + tsx).
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import recipesJson from '../assets/data/recipes.json'
import { isRecipe } from '../src/utils/guards'
import { formatQuantity, scaleQuantity } from '../src/utils/scaleQuantity'
import { hasErrors, validateRecipeDraft, validateRegister, type RecipeDraft } from '../src/utils/validators'
import { parseRecipeQrCode } from '../src/utils/qr'
import { parseInputDate, toInputDate } from '../src/utils/dates'
import { matchesSearch } from '../src/utils/search'

const raw: unknown[] = recipesJson
const firstRecipe = raw[0] as Record<string, unknown>

describe('recipes.json + isRecipe', () => {
  it('contient 20 recettes valides aux ids uniques', () => {
    const recipes = raw.filter(isRecipe)
    assert.equal(recipes.length, 20)
    assert.equal(new Set(recipes.map((recipe) => recipe.id)).size, 20)
    assert.equal(new Set(recipes.map((recipe) => recipe.category)).size, 5)
  })
  it('rejette une catégorie inconnue, une quantité en texte, des étapes vides', () => {
    assert.equal(isRecipe({ ...firstRecipe, category: 'dessrt' }), false)
    assert.equal(isRecipe({ ...firstRecipe, ingredients: [{ name: 'Pâtes', quantity: '200', unit: 'g' }] }), false)
    assert.equal(isRecipe({ ...firstRecipe, steps: [] }), false)
  })
})

describe('scaleQuantity', () => {
  it('applique la règle de trois', () => {
    assert.equal(scaleQuantity(200, 2, 3), 300)
    assert.equal(scaleQuantity(0.5, 2, 1), 0.25)
  })
  it('arrondit à 2 décimales', () => assert.equal(scaleQuantity(1, 3, 1), 0.33))
  it('formate à la française', () => assert.equal(formatQuantity(1.5), '1,5'))
})

describe('validateurs', () => {
  it('accepte une inscription valide', () => {
    assert.equal(hasErrors(validateRegister({ name: 'Amin', email: 'a@b.fr', password: '12345678', confirmPassword: '12345678' })), false)
  })
  it('signale chaque champ invalide', () => {
    const errors = validateRegister({ name: 'A', email: 'pas-un-email', password: '123', confirmPassword: 'x' })
    assert.ok(errors.name && errors.email && errors.password && errors.confirmPassword)
  })
  const draft = (quantity: string, name = 'Lait'): RecipeDraft => ({
    title: 'Test',
    durationMin: '10',
    servings: '2',
    ingredients: [{ key: '1', name, quantity, unit: 'ml' }],
    steps: [{ key: 's', text: 'Mélanger' }],
  })
  it('exige un ingrédient et des quantités > 0', () => {
    assert.ok(validateRecipeDraft(draft('100', '')).ingredients)
    assert.ok(validateRecipeDraft(draft('0')).ingredients)
    assert.equal(hasErrors(validateRecipeDraft(draft('1,5'))), false)
  })
})

describe('QR code, dates, recherche', () => {
  it('extrait l’identifiant d’un QR CookNote', () => {
    assert.equal(parseRecipeQrCode('cooknote://recipe/r-001'), 'r-001')
    assert.equal(parseRecipeQrCode('https://exemple.com'), null)
  })
  it('valide les dates JJ/MM/AAAA', () => {
    const today = toInputDate(new Date().toISOString())
    assert.notEqual(parseInputDate(today), null)
    assert.equal(parseInputDate('31/02/2026'), null)
    assert.equal(parseInputDate('01/01/2099'), null)
  })
  it('cherche sans tenir compte des accents ni de la casse', () => {
    const pates = raw.filter(isRecipe).find((recipe) => recipe.id === 'r-005')
    assert.ok(pates)
    assert.ok(matchesSearch(pates, 'pates'))
    assert.ok(matchesSearch(pates, 'THON'))
    assert.equal(matchesSearch(pates, 'chocolat'), false)
  })
})
