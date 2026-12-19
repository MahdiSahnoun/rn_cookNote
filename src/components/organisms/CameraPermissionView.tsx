import { Linking, View } from 'react-native'
import Button from '@/components/atoms/Button'
import Icon from '@/components/atoms/Icon'
import Text from '@/components/atoms/Text'
import { spacing } from '@/theme/colors'

type CameraPermissionViewProps = {
  canAskAgain: boolean
  onRequest: () => void
  color?: string
}

// Affiché quand la caméra n'est pas autorisée.
// Si l'utilisateur a définitivement refusé, le système ne repose plus la
// question : seule solution, ouvrir les Réglages de l'app.
function CameraPermissionView({ canAskAgain, onRequest, color }: CameraPermissionViewProps) {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl, gap: spacing.md }}>
      <Icon name="camera-outline" size={48} color={color} />
      <Text variant="subtitle" align="center" color={color}>
        Accès à la caméra refusé
      </Text>
      <Text align="center" color={color}>
        CookNote a besoin de la caméra pour photographier vos plats et scanner les QR codes.
      </Text>
      {canAskAgain ? (
        <Button title="Autoriser la caméra" onPress={onRequest} />
      ) : (
        <Button title="Ouvrir les réglages" icon="settings-outline" onPress={() => void Linking.openSettings()} />
      )}
    </View>
  )
}

export default CameraPermissionView
