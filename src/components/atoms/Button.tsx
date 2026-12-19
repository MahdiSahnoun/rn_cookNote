import { ActivityIndicator, Pressable, View, type StyleProp, type ViewStyle } from 'react-native'
import { useTheme } from '@/theme/ThemeContext'
import { radius, spacing } from '@/theme/colors'
import Icon, { type IconName } from './Icon'
import Text from './Text'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'

type ButtonProps = {
  title: string
  onPress: () => void
  variant?: ButtonVariant
  icon?: IconName
  loading?: boolean
  disabled?: boolean
  compact?: boolean
  style?: StyleProp<ViewStyle>
}

function Button({ title, onPress, variant = 'primary', icon, loading = false, disabled = false, compact = false, style }: ButtonProps) {
  const { colors } = useTheme()
  const isDisabled = disabled || loading

  const palette: Record<ButtonVariant, { background: string; text: string; border: string }> = {
    primary: { background: colors.primary, text: colors.onPrimary, border: colors.primary },
    secondary: { background: colors.secondary, text: colors.text, border: colors.border },
    ghost: { background: 'transparent', text: colors.primary, border: 'transparent' },
    danger: { background: 'transparent', text: colors.danger, border: colors.danger },
  }
  const { background, text, border } = palette[variant]

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      style={({ pressed }) => [
        {
          minHeight: compact ? 38 : 50,
          paddingHorizontal: compact ? spacing.md : spacing.lg,
          borderRadius: radius.md,
          backgroundColor: background,
          borderWidth: 1,
          borderColor: border,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: isDisabled ? 0.55 : pressed ? 0.8 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={text} />
      ) : (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
          {icon ? <Icon name={icon} size={18} color={text} /> : null}
          <Text variant="label" color={text} style={{ fontSize: compact ? 13 : 15 }}>
            {title}
          </Text>
        </View>
      )}
    </Pressable>
  )
}

export default Button
