// Tests unitaires (bonus X4) : lancés avec `npm test` (runner natif de Node + tsx).
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import recipesJson from '../assets/data/recipes.json'
import { isRecipe } from '../src/utils/guards'
import { formatQuantity, scaleQuantity } from '../src/utils/scaleQuantity'
import { hasErrors, validateRecipeDraft, validateRegister, type RecipeDraft } from '../src/utils/validators'
import { buildCatalogQrCode, buildSharedQrCode, MAX_QR_LENGTH, parseRecipeQrCode, parseSharedQrCode } from '../src/utils/qr'
import { parseInputDate, toInputDate } from '../src/utils/dates'
import { mergeIngredients } from '../src/utils/mergeIngredients'
import { InvalidRecipeFileError, parseRecipesFile, recipeSignature, serializeRecipes } from '../src/utils/recipeTransfer'
import type { ShoppingItem } from '../src/types/ShoppingItem'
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

describe('fusion des ingrédients', () => {
  const item = (id: string, name: string, quantity: number, unit: string, recipeTitle: string, checked = false): ShoppingItem => ({
    id, name, quantity, unit, recipeTitle, recipeId: recipeTitle, checked,
  })
  it('additionne même nom + même unité, sans tenir compte des accents ni de la casse', () => {
    const lines = mergeIngredients([item('1', 'Pâtes', 0.1, 'g', 'A', true), item('2', 'pates', 0.2, 'g', 'B')])
    assert.equal(lines.length, 1)
    assert.equal(lines[0]?.quantity, 0.3)
    assert.deepEqual(lines[0]?.itemIds, ['1', '2'])
    assert.deepEqual(lines[0]?.recipeTitles, ['A', 'B'])
    assert.equal(lines[0]?.checked, false)
  })
  it('ne mélange pas des unités différentes', () => {
    assert.equal(mergeIngredients([item('1', 'Thon', 200, 'g', 'A'), item('2', 'Thon', 1, 'boîte', 'B')]).length, 2)
  })
})

describe('export / import et partage', () => {
  const recipes = raw.filter(isRecipe)
  const recipe = recipes[0]
  assert.ok(recipe)

  it('relit un export à l’identique, sans la photo', () => {
    const parsed = parseRecipesFile(serializeRecipes(recipes))
    assert.equal(parsed.invalidCount, 0)
    assert.deepEqual(parsed.recipes.map(recipeSignature), recipes.map(recipeSignature))
    assert.ok(parsed.recipes.every((item) => item.image === ''))
  })
  it('ignore les recettes invalides et refuse un autre fichier', () => {
    const file = JSON.stringify({ format: 'cooknote-recipes', version: 1, recipes: [recipe, { title: 'Incomplète' }, null] })
    assert.equal(parseRecipesFile(file).recipes.length, 1)
    assert.equal(parseRecipesFile(file).invalidCount, 2)
    for (const text of ['pas du json', 'null', '[]', '{"recipes":[]}']) {
      assert.throws(() => parseRecipesFile(text), InvalidRecipeFileError)
    }
  })
  it('partage une recette perso entière par QR code, accents compris', () => {
    const mine = { ...recipe, title: 'Crème brûlée 🍮', steps: ['Mélanger', 'Cuire'] }
    const code = buildSharedQrCode(mine)
    assert.ok(code)
    assert.match(code, /^[\x20-\x7e]+$/)
    const read = parseSharedQrCode(code)
    assert.ok(read)
    assert.equal(recipeSignature(read), recipeSignature(mine))
  })
  it('refuse un QR code trop long ou invalide', () => {
    assert.equal(buildSharedQrCode({ ...recipe, steps: ['x'.repeat(MAX_QR_LENGTH)] }), null)
    assert.equal(parseSharedQrCode('cooknote://import/{"title":"x"}'), null)
    assert.equal(parseSharedQrCode('cooknote://import/abc'), null)
    assert.equal(parseRecipeQrCode(buildCatalogQrCode(recipe.id)), recipe.id)
  })
})
