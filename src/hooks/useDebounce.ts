import { useEffect, useState } from 'react'
//delai ll search bar pour eviter ke chaque frappe de lettre lance une recherche

// Debounce : la valeur renvoyée ne change que si l'utilisateur arrête de
// taper pendant `delay` ms. Sans ça, chaque lettre lancerait une recherche.
// Le nettoyage (clearTimeout) annule le minuteur précédent à chaque frappe.
export function useDebounce<T>(value: T, delay = 400): T {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])

  return debounced
}
