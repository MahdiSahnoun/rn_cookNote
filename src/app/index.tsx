import { Redirect } from 'expo-router'
import { useIsLoggedIn } from '@/store/useAuthStore'

// Point d'entrée "/" : redirige selon la session.
export default function Index() {
  const isLoggedIn = useIsLoggedIn()
  return <Redirect href={isLoggedIn ? '/discover' : '/login'} />
}
