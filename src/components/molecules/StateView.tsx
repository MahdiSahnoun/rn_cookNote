import { ActivityIndicator, View } from 'react-native'
import Button from '@/components/atoms/Button'
import Icon, { type IconName } from '@/components/atoms/Icon'
import Text from '@/components/atoms/Text'
import { useTheme } from '@/theme/ThemeContext'
import { spacing } from '@/theme/colors'

type StateViewProps =
  | { type: 'loading'; message?: string }
  | { type: 'empty'; title: string; message?: string; icon?: IconName; actionLabel?: string; onAction?: () => void }
  | { type: 'error'; message: string; onRetry: () => void }

// Les trois états obligatoires : chargement, vide, erreur (+ Réessayer).
// L'union discriminée sur `type` oblige à fournir onRetry pour une erreur.
function StateView(props: StateViewProps) {
  const { colors } = useTheme()
  const container = { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl, gap: spacing.md } as const

  if (props.type === 'loading') {
    return (
      <View style={container}>
        <ActivityIndicator size="large" color={colors.primary} />
        {props.message ? <Text muted>{props.message}</Text> : null}
      </View>
    )
  }

  if (props.type === 'error') {
    return (
      <View style={container}>
        <Icon name="cloud-offline-outline" size={44} color={colors.danger} />
        <Text align="center">{props.message}</Text>
        <Button title="Réessayer" icon="refresh" onPress={props.onRetry} compact />
      </View>
    )
  }

  return (
    <View style={container}>
      <View style={{ width: 84, height: 84, borderRadius: 42, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={props.icon ?? 'leaf-outline'} size={38} color={colors.primary} />
      </View>
      <Text variant="subtitle" align="center">
        {props.title}
      </Text>
      {props.message ? (
        <Text muted align="center">
          {props.message}
        </Text>
      ) : null}
      {props.actionLabel && props.onAction ? <Button title={props.actionLabel} onPress={props.onAction} compact /> : null}
    </View>
  )
}

export default StateView
