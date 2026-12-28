import { Pressable } from 'react-native'
import { useTheme } from '@/theme/ThemeContext'
import { radius } from '@/theme/colors'
import Icon, { type IconName } from './Icon'

// plain : icône seule ; surface : pastille claire ; primary : action principale de l'écran.
export type IconButtonVariant = 'plain' | 'surface' | 'primary'

type IconButtonProps = {
  name: IconName
  onPress: () => void
  accessibilityLabel: string
  color?: string
  variant?: IconButtonVariant
  size?: number
}

function IconButton({ name, onPress, accessibilityLabel, color, variant = 'plain', size = 22 }: IconButtonProps) {
  const { colors } = useTheme()
  const backgrounds: Record<IconButtonVariant, string> = { plain: 'transparent', surface: colors.surface, primary: colors.primary }
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={8}
      style={({ pressed }) => ({
        width: 40,
        height: 40,
        borderRadius: radius.pill,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: backgrounds[variant],
        opacity: pressed ? 0.6 : 1,
      })}
    >
      <Icon name={name} size={size} color={color ?? (variant === 'primary' ? colors.onPrimary : undefined)} />
    </Pressable>
  )
}

export default IconButton
