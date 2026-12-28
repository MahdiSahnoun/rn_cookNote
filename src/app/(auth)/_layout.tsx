import { Stack } from 'expo-router'

// Écran ouvert par défaut quand on arrive dans ce groupe (ex. après la déconnexion).
export const unstable_settings = { anchor: 'login' }

export default function AuthLayout() {
  //cacher header pour toutes les pages de l'authentification
  //fait une pile pur stocker les pages de l'authentification et les afficher les unes après les autres 
  return <Stack screenOptions={{ headerShown: false }} />
}
