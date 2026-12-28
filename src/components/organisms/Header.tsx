import { router } from 'expo-router'
import type { ReactNode } from 'react'
import { View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import IconButton from '@/components/atoms/IconButton'
import Text from '@/components/atoms/Text'
import ProfileButton from '@/components/molecules/ProfileButton'
import { useTheme } from '@/theme/ThemeContext'
import { radius, spacing } from '@/theme/colors'

type HeaderProps = {
  title: string
  subtitle?: string
  showBack?: boolean
  // Écran principal d'un onglet : grand titre + accès au profil.
  large?: boolean
  right?: ReactNode
}

// Bandeau coloré qui passe sous la barre d'état. Deux tailles :
// grand titre pour les onglets, titre compact + retour pour les autres écrans.
function Header({ title, subtitle, showBack = false, large = false, right }: HeaderProps) {
  const { colors } = useTheme()
  const insets = useSafeAreaInsets()
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        paddingTop: insets.top + spacing.md,
        paddingBottom: large ? spacing.lg : spacing.md,
        paddingHorizontal: spacing.lg,
        backgroundColor: colors.primarySoft,
        borderBottomLeftRadius: radius.xl,
        borderBottomRightRadius: radius.xl,
      }}
    >
      {showBack ? <IconButton name="chevron-back" variant="surface" accessibilityLabel="Retour" onPress={() => router.back()} /> : null}
      <View style={{ flex: 1, minHeight: 40, justifyContent: 'center' }}>
        <Text variant={large ? 'hero' : 'subtitle'} numberOfLines={large ? 1 : 2}>
          {title}
        </Text>
        {subtitle ? (
          <Text variant="label" muted numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {right || large ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
          {right}
          {large ? <ProfileButton /> : null}
        </View>
      ) : null}
    </View>
  )
}

export default Header
