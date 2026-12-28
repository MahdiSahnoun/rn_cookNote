import { useStoresHydrated } from '@/hooks/useStoresHydrated'; //mel mmkv
import { useIsLoggedIn } from '@/store/useAuthStore'; //mel zzzzzzzzustand
import { ThemeProvider, useTheme } from '@/theme/ThemeContext'
import { Stack } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { useEffect } from 'react'
import { SafeAreaProvider } from 'react-native-safe-area-context'

// Le splash natif reste affiché tant qu'on ne l'a pas caché explicitement.
void SplashScreen.preventAutoHideAsync()

function RootNavigator() {
  const { colors } = useTheme()
  const hydrated = useStoresHydrated()
  const isLoggedIn = useIsLoggedIn()

  // On ne cache le splash qu'une fois TOUS les stores réhydratés depuis MMKV.
  useEffect(() => {
    if (hydrated) SplashScreen.hide()
  }, [hydrated])

  if (!hydrated) return null

  // Flux public / privé : Stack.Protected n'expose un groupe d'écrans que si `guard` est vrai.
  // Quand currentUserId change (connexion / déconnexion), `redirectTo` remplace directement
  // l'écran devenu interdit par l'autre groupe. Sans lui, Expo Router repasse par `index`,
  // qui n'affiche rien : l'écran restait blanc après la déconnexion.
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Screen name="index" />
      <Stack.Protected guard={!isLoggedIn} redirectTo="(tabs)">
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
      <Stack.Protected guard={isLoggedIn} redirectTo="(auth)">
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="profile" />
        <Stack.Screen name="scan" options={{ presentation: 'fullScreenModal', animation: 'slide_from_bottom' }} />
      </Stack.Protected>
    </Stack>
  )
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <RootNavigator />
      </ThemeProvider>
    </SafeAreaProvider>
  )
}
