import { useRecipesStore } from '@/store/useRecipesStore'
import { useTheme } from '@/theme/ThemeContext'
import Ionicons from '@expo/vector-icons/Ionicons'
import { Tabs } from 'expo-router'
import { useEffect, type ComponentProps } from 'react'
import type { ColorValue } from 'react-native'
import { useShallow } from 'zustand/react/shallow'

type IoniconName = ComponentProps<typeof Ionicons>['name']

function tabIcon(name: IoniconName, focusedName: IoniconName) {
  return function TabBarIcon({ color, focused, size }: { color: ColorValue; focused: boolean; size: number }) {
    return <Ionicons name={focused ? focusedName : name} color={typeof color === 'string' ? color : undefined} size={size} />
  }
}

// Onglet ouvert par défaut quand on arrive dans ce groupe (ex. après la connexion).
export const unstable_settings = { anchor: 'discover' }

export default function TabsLayout() {
  const { colors } = useTheme()
  const { status, loadCatalog } = useRecipesStore(useShallow((state) => ({ status: state.status, loadCatalog: state.loadCatalog })))

  // Le catalogue est chargé une fois à l'entrée dans la partie privée.
  useEffect(() => {
    if (status === 'idle') void loadCatalog()
  }, [status, loadCatalog])

  return (
    <Tabs
      backBehavior="initialRoute"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
      }}
    >
      <Tabs.Screen name="discover" options={{ title: 'Découvrir', tabBarIcon: tabIcon('compass-outline', 'compass') }} />
      <Tabs.Screen name="recipes" options={{ title: 'Mes recettes', tabBarIcon: tabIcon('book-outline', 'book') }} />
      <Tabs.Screen name="shopping" options={{ title: 'Courses', tabBarIcon: tabIcon('cart-outline', 'cart') }} />
      <Tabs.Screen name="journal" options={{ title: 'Carnet', tabBarIcon: tabIcon('journal-outline', 'journal') }} />
    </Tabs>
  )
}
