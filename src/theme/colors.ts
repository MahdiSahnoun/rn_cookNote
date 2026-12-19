// Design system CookNote : vert sauge (principal), crème (secondaire), orange doux (accent).

export type ThemeMode = 'light' | 'dark'

export type ThemeColors = {
  primary: string
  primaryDark: string
  primarySoft: string
  onPrimary: string
  secondary: string
  accent: string
  background: string
  surface: string
  surfaceAlt: string
  text: string
  textMuted: string
  border: string
  danger: string
  success: string
  star: string
  overlay: string
}

export const lightColors: ThemeColors = {
  primary: '#6B8F5E',
  primaryDark: '#4F6E44',
  primarySoft: '#E4ECDD',
  onPrimary: '#FFFFFF',
  secondary: '#F3EBDD',
  accent: '#E9965A',
  background: '#FAF8F3',
  surface: '#FFFFFF',
  surfaceAlt: '#F1EEE6',
  text: '#2B2E28',
  textMuted: '#6F736B',
  border: '#E2DED3',
  danger: '#C8553D',
  success: '#5E8C4A',
  star: '#E9A23B',
  overlay: 'rgba(0,0,0,0.45)',
}

export const darkColors: ThemeColors = {
  primary: '#8DB27D',
  primaryDark: '#6B8F5E',
  primarySoft: '#2E3B2A',
  onPrimary: '#14180F',
  secondary: '#3A3630',
  accent: '#F0A672',
  background: '#1E201D',
  surface: '#2A2D28',
  surfaceAlt: '#33372F',
  text: '#EEEDE8',
  textMuted: '#A6AA9F',
  border: '#3E423A',
  danger: '#E07A62',
  success: '#8DB27D',
  star: '#F0B44C',
  overlay: 'rgba(0,0,0,0.6)',
}

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const

export const radius = { sm: 8, md: 12, lg: 16, xl: 24, pill: 999 } as const

export const fontSizes = { caption: 12, label: 13, body: 15, subtitle: 17, title: 22, hero: 28 } as const
