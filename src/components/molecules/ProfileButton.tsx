import { router } from 'expo-router'
import { Pressable } from 'react-native'
import Text from '@/components/atoms/Text'
import { useCurrentUser } from '@/store/useAuthStore'
import { useTheme } from '@/theme/ThemeContext'
import { radius } from '@/theme/colors'

// Avatar avec l'initiale de l'utilisateur : ouvre le profil depuis chaque onglet.
function ProfileButton() {
  const { colors } = useTheme()
  const user = useCurrentUser()
  return (
    <Pressable
      onPress={() => router.push('/profile')}
      accessibilityRole="button"
      accessibilityLabel="Profil"
      hitSlop={4}
      style={({ pressed }) => ({
        width: 40,
        height: 40,
        borderRadius: radius.pill,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.accent,
        opacity: pressed ? 0.6 : 1,
      })}
    >
      <Text variant="subtitle" color="#2B2E28">
        {user?.name.charAt(0).toUpperCase() ?? '?'}
      </Text>
    </Pressable>
  )
}

export default ProfileButton
