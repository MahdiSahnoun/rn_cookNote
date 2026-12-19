export type Rating = 1 | 2 | 3 | 4 | 5

export type JournalEntry = {
  id: string
  recipeId: string
  recipeTitle: string
  // Nom du fichier photo dans le dossier documents, ou null.
  photo: string | null
  // Date ISO (ex. 2026-12-16T09:00:00.000Z)
  date: string
  rating: Rating
  comment: string
}

export type JournalEntryInput = Omit<JournalEntry, 'id'>
