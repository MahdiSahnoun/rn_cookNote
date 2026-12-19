import { router } from 'expo-router'
import type { ReactNode } from 'react'
import { View } from 'react-native'
import IconButton from '@/components/atoms/IconButton'
import Text from '@/components/atoms/Text'
import { spacing } from '@/theme/colors'

type HeaderProps = {
  title: string
  subtitle?: string
  showBack?: boolean
  right?: ReactNode
}

function Header({ title, subtitle, showBack = false, right }: HeaderProps) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.sm, minHeight: 56 }}>
      {showBack ? <IconButton name="chevron-back" accessibilityLabel="Retour" onPress={() => router.back()} /> : null}
      <View style={{ flex: 1 }}>
        <Text variant="title" numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text variant="caption" muted numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {right ? <View style={{ flexDirection: 'row', alignItems: 'center' }}>{right}</View> : null}
    </View>
  )
}

export default Header
