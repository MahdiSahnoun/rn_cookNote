import { useCallback, useEffect, useState } from 'react'
import type { AsyncStatus } from '@/types/Status'

type AsyncState<T> = {
  status: AsyncStatus
  data: T | null
  error: unknown
  retry: () => void
}

// Résultat d'une exécution précise de la tâche (on mémorise QUELLE tâche l'a produit).
type Settled<T> = { task: () => Promise<T>; attempt: number; status: 'success' | 'error'; data: T | null; error: unknown }

// Exécute une fonction asynchrone (ex. une action de store) et expose
// status / data / error + retry, pour afficher chargement / vide / erreur.
// `task` doit être mémorisée (useCallback) : elle est relancée quand elle change.
export function useAsync<T>(task: () => Promise<T>): AsyncState<T> {
  const [attempt, setAttempt] = useState(0)
  const [settled, setSettled] = useState<Settled<T> | null>(null)

  useEffect(() => {
    let cancelled = false
    task()
      .then((data) => {
        if (!cancelled) setSettled({ task, attempt, status: 'success', data, error: null })
      })
      .catch((error: unknown) => {
        if (!cancelled) setSettled({ task, attempt, status: 'error', data: null, error })
      })
    // Nettoyage : si la recherche change (ou si l'écran est quitté) avant la réponse,
    // l'ancienne réponse est ignorée. Ex. "pa" qui arrive après "pates".
    return () => {
      cancelled = true
    }
  }, [task, attempt])

  const retry = useCallback(() => setAttempt((value) => value + 1), [])

  // Statut dérivé (pas de setState "loading") : tant que le résultat stocké
  // ne correspond pas à la tâche courante, on est en chargement.
  const isCurrent = settled !== null && settled.task === task && settled.attempt === attempt
  return {
    status: isCurrent ? settled.status : 'loading',
    data: isCurrent ? settled.data : null,
    error: isCurrent ? settled.error : null,
    retry,
  }
}

export function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Une erreur inattendue est survenue.'
}
