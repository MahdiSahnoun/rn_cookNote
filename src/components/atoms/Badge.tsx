import { useTheme } from '@/theme/ThemeContext'
import { radius, spacing } from '@/theme/colors'
import { View } from 'react-native'
import Text from './Text'

export type BadgeTone = 'primary' | 'accent' | 'neutral' | 'danger'

type BadgeProps = {
  label: string
  tone?: BadgeTone
}

function Badge({ label, tone = 'neutral' }: BadgeProps) {
  const { colors } = useTheme()
  const tones: Record<BadgeTone, { background: string; text: string }> = {
    primary: { background: colors.primarySoft, text: colors.primaryDark },
    accent: { background: colors.secondary, text: colors.accent },
    neutral: { background: colors.surfaceAlt, text: colors.textMuted },
    danger: { background: colors.surfaceAlt, text: colors.danger },
  }
  const { background, text } = tones[tone]
  return (
    <View style={{ alignSelf: 'flex-start', backgroundColor: background, borderRadius: radius.pill, paddingHorizontal: spacing.sm + 2, paddingVertical: 3 }}>
      <Text variant="caption" color={text} style={{ fontWeight: '600' }}>
        {label}
      </Text>
    </View>
  )
}

export default Badge
