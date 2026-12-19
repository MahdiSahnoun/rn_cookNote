import type { ReactNode } from 'react'
import { Text as RNText, type StyleProp, type TextStyle } from 'react-native'
import { useTheme } from '@/theme/ThemeContext'
import { fontSizes } from '@/theme/colors'

export type TextVariant = 'hero' | 'title' | 'subtitle' | 'body' | 'label' | 'caption' | 'error'

type TextProps = {
  children: ReactNode
  variant?: TextVariant
  align?: TextStyle['textAlign']
  muted?: boolean
  color?: string
  numberOfLines?: number
  style?: StyleProp<TextStyle>
}

const variantStyles: Record<TextVariant, TextStyle> = {
  hero: { fontSize: fontSizes.hero, fontWeight: '800' },
  title: { fontSize: fontSizes.title, fontWeight: '700' },
  subtitle: { fontSize: fontSizes.subtitle, fontWeight: '600' },
  body: { fontSize: fontSizes.body, fontWeight: '400', lineHeight: 22 },
  label: { fontSize: fontSizes.label, fontWeight: '600' },
  caption: { fontSize: fontSizes.caption, fontWeight: '400' },
  error: { fontSize: fontSizes.caption, fontWeight: '500' },
}

function Text({ children, variant = 'body', align, muted = false, color, numberOfLines, style }: TextProps) {
  const { colors } = useTheme()
  const textColor = color ?? (variant === 'error' ? colors.danger : muted ? colors.textMuted : colors.text)
  return (
    <RNText numberOfLines={numberOfLines} style={[variantStyles[variant], { color: textColor, textAlign: align }, style]}>
      {children}
    </RNText>
  )
}

export default Text
