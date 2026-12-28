import type { ShoppingItem } from '@/types/ShoppingItem'
import { normalize } from './search'

// Une ligne affichée dans la liste de courses. Elle représente un seul article
// (vue « Par recette ») ou plusieurs articles identiques (vue « Fusionnée »).
export type ShoppingLine = {
  key: string
  itemIds: string[]
  name: string
  unit: string
  quantity: number
  checked: boolean
  recipeTitles: string[]
}

export function toShoppingLine(item: ShoppingItem): ShoppingLine {
  return {
    key: item.id,
    itemIds: [item.id],
    name: item.name,
    unit: item.unit,
    quantity: item.quantity,
    checked: item.checked,
    recipeTitles: [item.recipeTitle],
  }
}

// Fusionne les ingrédients identiques : même nom (sans accents ni casse) ET même
// unité. On n'additionne jamais 200 g et 1 boîte.
// La fusion se fait à l'affichage : le store garde les articles d'origine, donc
// on peut toujours revenir à la vue par recette.
export function mergeIngredients(items: readonly ShoppingItem[]): ShoppingLine[] {
  const groups = items.reduce<Map<string, ShoppingLine>>((acc, item) => {
    const key = `${normalize(item.name)}|${normalize(item.unit)}`
    const line = acc.get(key)
    if (!line) return acc.set(key, { ...toShoppingLine(item), key })
    return acc.set(key, {
      ...line,
      itemIds: [...line.itemIds, item.id],
      // Arrondi à 2 décimales, comme scaleQuantity (évite 0.30000000000000004).
      quantity: Math.round((line.quantity + item.quantity) * 100) / 100,
      // La ligne est cochée seulement si TOUS ses articles le sont.
      checked: line.checked && item.checked,
      recipeTitles: line.recipeTitles.includes(item.recipeTitle) ? line.recipeTitles : [...line.recipeTitles, item.recipeTitle],
    })
  }, new Map())
  return [...groups.values()].sort((a, b) => a.name.localeCompare(b.name, 'fr'))
}
