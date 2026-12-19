import Ionicons from '@expo/vector-icons/Ionicons'
import type { ComponentProps } from 'react'
import { useTheme } from '@/theme/ThemeContext'

export type IconName = ComponentProps<typeof Ionicons>['name']

type IconProps = {
  name: IconName
  size?: number
  color?: string
}

function Icon({ name, size = 22, color }: IconProps) {
  const { colors } = useTheme()
  return <Ionicons name={name} size={size} color={color ?? colors.text} />
}

export default Icon
