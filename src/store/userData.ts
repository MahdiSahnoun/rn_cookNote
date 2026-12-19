// Séparation des données par utilisateur.
// Chaque store "privé" (favoris, courses, carnet, recettes perso) range ses
// données dans un dictionnaire indexé par l'id de l'utilisateur :
//   { "user-a": [...], "user-b": [...] }
// Les sélecteurs ne lisent QUE la case de l'utilisateur connecté :
// deux comptes sur le même téléphone ne voient jamais les données de l'autre.

export type ByUser<T> = Record<string, T>

// Constante partagée : renvoyer toujours la MÊME référence quand la liste est vide.
// Un nouveau [] à chaque appel ferait re-rendre le composant en boucle
// (Zustand compare les sélections avec ===).
export const EMPTY_LIST: readonly never[] = Object.freeze([])

export function updateUserList<T>(byUser: ByUser<T[]>, userId: string, update: (list: T[]) => T[]): ByUser<T[]> {
  return { ...byUser, [userId]: update(byUser[userId] ?? []) }
}

export function removeUser<T>(byUser: ByUser<T>, userId: string): ByUser<T> {
  const copy = { ...byUser }
  delete copy[userId]
  return copy
}
