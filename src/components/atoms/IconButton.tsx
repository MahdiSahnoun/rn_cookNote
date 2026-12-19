import { Pressable } from 'react-native'
import { useTheme } from '@/theme/ThemeContext'
import { radius } from '@/theme/colors'
import Icon, { type IconName } from './Icon'

type IconButtonProps = {
  name: IconName
  onPress: () => void
  accessibilityLabel: string
  color?: string
  filled?: boolean
  size?: number
}

function IconButton({ name, onPress, accessibilityLabel, color, filled = false, size = 22 }: IconButtonProps) {
  const { colors } = useTheme()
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
        backgroundColor: filled ? colors.surface : 'transparent',
        opacity: pressed ? 0.6 : 1,
      })}
    >
      <Icon name={name} size={size} color={color} />
    </Pressable>
  )
}

export default IconButton
