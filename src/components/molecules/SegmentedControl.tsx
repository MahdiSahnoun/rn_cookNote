import { Pressable, View } from 'react-native'
import Text from '@/components/atoms/Text'
import { useTheme } from '@/theme/ThemeContext'
import { radius, spacing } from '@/theme/colors'

type Option<T extends string> = { value: T; label: string }

type SegmentedControlProps<T extends string> = {
  options: readonly Option<T>[]
  value: T
  onChange: (value: T) => void
}

// Composant générique : T est l'union des valeurs possibles (ex. 'favorites' | 'mine').
function SegmentedControl<T extends string>({ options, value, onChange }: SegmentedControlProps<T>) {
  const { colors } = useTheme()
  return (
    <View style={{ flexDirection: 'row', backgroundColor: colors.surfaceAlt, borderRadius: radius.md, padding: 4 }}>
      {options.map((option) => {
        const selected = option.value === value
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            style={{ flex: 1, paddingVertical: spacing.sm, borderRadius: radius.sm, alignItems: 'center', backgroundColor: selected ? colors.surface : 'transparent' }}
          >
            <Text variant="label" color={selected ? colors.primary : colors.textMuted}>
              {option.label}
            </Text>
          </Pressable>
        )
      })}
    </View>
  )
}

export default SegmentedControl
