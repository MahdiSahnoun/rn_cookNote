import { View } from 'react-native'
import IconButton from '@/components/atoms/IconButton'
import Text from '@/components/atoms/Text'
import { useTheme } from '@/theme/ThemeContext'
import { radius, spacing } from '@/theme/colors'

type ServingsSelectorProps = {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
}

function ServingsSelector({ value, onChange, min = 1, max = 8 }: ServingsSelectorProps) {
  const { colors } = useTheme()
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, backgroundColor: colors.surfaceAlt, borderRadius: radius.pill, paddingHorizontal: spacing.xs }}>
      <IconButton name="remove" accessibilityLabel="Moins de personnes" onPress={() => onChange(Math.max(min, value - 1))} color={value <= min ? colors.border : colors.text} />
      <Text variant="label">{`${value} pers.`}</Text>
      <IconButton name="add" accessibilityLabel="Plus de personnes" onPress={() => onChange(Math.min(max, value + 1))} color={value >= max ? colors.border : colors.text} />
    </View>
  )
}

export default ServingsSelector
