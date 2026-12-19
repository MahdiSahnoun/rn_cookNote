export function formatDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
}

// "2026-12-16T..." -> "16/12/2026" (valeur affichée dans le champ date)
export function toInputDate(isoDate: string): string {
  const date = new Date(isoDate)
  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  return `${day}/${month}/${date.getFullYear()}`
}

// "16/12/2026" -> ISO, ou null si la date est invalide ou dans le futur.
export function parseInputDate(text: string): string | null {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text.trim())
  if (!match) return null
  const [, day, month, year] = match
  const date = new Date(Number(year), Number(month) - 1, Number(day), 12)
  const isRealDate = date.getDate() === Number(day) && date.getMonth() === Number(month) - 1
  // On compare à la fin de la journée : saisir la date du jour doit toujours être accepté.
  const endOfToday = new Date()
  endOfToday.setHours(23, 59, 59, 999)
  if (!isRealDate || date.getTime() > endOfToday.getTime()) return null
  return date.toISOString()
}
