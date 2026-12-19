import { Pressable } from 'react-native'
import { useTheme } from '@/theme/ThemeContext'
import { radius, spacing } from '@/theme/colors'
import Text from './Text'

type ChipProps = {
  label: string
  selected: boolean
  onPress: () => void
}

// Pastille sélectionnable (filtres, choix de catégorie dans les formulaires).
function Chip({ label, selected, onPress }: ChipProps) {
  const { colors } = useTheme()
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={{
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm - 1,
        borderRadius: radius.pill,
        borderWidth: 1,
        borderColor: selected ? colors.primary : colors.border,
        backgroundColor: selected ? colors.primary : colors.surface,
      }}
    >
      <Text variant="label" color={selected ? colors.onPrimary : colors.text}>
        {label}
      </Text>
    </Pressable>
  )
}

export default Chip
