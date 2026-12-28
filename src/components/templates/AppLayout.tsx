import type { ReactNode } from 'react'
import { KeyboardAvoidingView, ScrollView, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { StatusBar } from 'expo-status-bar'
import Header from '@/components/organisms/Header'
import { useTheme } from '@/theme/ThemeContext'
import { spacing } from '@/theme/colors'

type AppLayoutProps = {
  children: ReactNode
  title?: string
  subtitle?: string
  showBack?: boolean
  headerRight?: ReactNode
  // "scroll" pour les formulaires/détails, "fixed" quand l'écran contient déjà une FlatList/SectionList
  // (une liste virtualisée ne doit pas être placée dans un ScrollView).
  scroll?: boolean
  // Dans les onglets, la barre du bas gère déjà la zone sûre inférieure.
  inTabs?: boolean
}

// Template commun à tous les écrans : zone sûre, barre d'état, header,
// gestion du clavier et défilement. Les écrans ne gèrent que leur contenu.
function AppLayout({ children, title, subtitle, showBack = false, headerRight, scroll = true, inTabs = false }: AppLayoutProps) {
  const insets = useSafeAreaInsets()
  const { colors, isDark } = useTheme()

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: title ? 0 : insets.top }}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      {/* Le Header gère lui-même la zone sûre du haut : sa couleur passe sous la barre d'état. */}
      {title ? <Header title={title} subtitle={subtitle} showBack={showBack} large={inTabs} right={headerRight} /> : null}
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
        {scroll ? (
          <ScrollView
            contentContainerStyle={{ flexGrow: 1, padding: spacing.lg, paddingBottom: (inTabs ? 0 : insets.bottom) + spacing.xl }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {children}
          </ScrollView>
        ) : (
          <View style={{ flex: 1, paddingTop: spacing.lg, paddingHorizontal: spacing.lg, paddingBottom: inTabs ? 0 : insets.bottom }}>{children}</View>
        )}
      </KeyboardAvoidingView>
    </View>
  )
}

export default AppLayout
