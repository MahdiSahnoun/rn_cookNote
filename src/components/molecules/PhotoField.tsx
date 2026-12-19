import { ActivityIndicator, View } from 'react-native'
import Button from '@/components/atoms/Button'
import Text from '@/components/atoms/Text'
import { useTheme } from '@/theme/ThemeContext'
import { radius, spacing } from '@/theme/colors'
import RecipeImage from './RecipeImage'

type PhotoFieldProps = {
  fileName: string | null
  busy: boolean
  onTakePhoto: () => void
  onPickFromGallery: () => void
  onRemove: () => void
}

// Aperçu de la photo + boutons Caméra / Galerie.
function PhotoField({ fileName, busy, onTakePhoto, onPickFromGallery, onRemove }: PhotoFieldProps) {
  const { colors } = useTheme()
  return (
    <View style={{ gap: spacing.sm }}>
      <Text variant="label">Photo</Text>
      <View style={{ height: 180, borderRadius: radius.lg, overflow: 'hidden', borderWidth: 1, borderColor: colors.border }}>
        {busy ? (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            <ActivityIndicator color={colors.primary} />
          </View>
        ) : (
          <RecipeImage image={fileName ?? ''} style={{ flex: 1 }} />
        )}
      </View>
      <View style={{ flexDirection: 'row', gap: spacing.sm }}>
        <Button title="Caméra" icon="camera-outline" variant="secondary" onPress={onTakePhoto} compact style={{ flex: 1 }} />
        <Button title="Galerie" icon="images-outline" variant="secondary" onPress={onPickFromGallery} compact style={{ flex: 1 }} />
        {fileName ? <Button title="Retirer" variant="danger" onPress={onRemove} compact /> : null}
      </View>
    </View>
  )
}

export default PhotoField
