import { Stack } from 'expo-router'

export default function AuthLayout() {
  //cacher header pour toutes les pages de l'authentification
  //fait une pile pur stocker les pages de l'authentification et les afficher les unes après les autres 
  return <Stack screenOptions={{ headerShown: false }} />
}
