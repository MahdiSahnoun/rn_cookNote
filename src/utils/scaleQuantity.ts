// Recalcule une quantité pour un autre nombre de personnes (règle de trois).
// Ex. 200 g pour 2 personnes -> 300 g pour 3 personnes.
// On arrondit à 2 décimales pour éviter les flottants du type 0.30000000000000004.
export function scaleQuantity(quantity: number, baseServings: number, targetServings: number): number {
  if (baseServings <= 0 || targetServings <= 0) return quantity
  const scaled = (quantity * targetServings) / baseServings
  return Math.round(scaled * 100) / 100
}

// Affichage lisible : 1.5 -> "1,5", 2 -> "2".
export function formatQuantity(quantity: number): string {
  return quantity.toLocaleString('fr-FR', { maximumFractionDigits: 2 })
}
