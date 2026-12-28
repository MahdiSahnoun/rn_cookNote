import { Modal, Pressable, View } from 'react-native'
import QRCode from 'react-native-qrcode-svg'
import Button from '@/components/atoms/Button'
import Text from '@/components/atoms/Text'
import { useTheme } from '@/theme/ThemeContext'
import { radius, spacing } from '@/theme/colors'
import type { Recipe } from '@/types/Recipe'
import { buildCatalogQrCode, buildSharedQrCode } from '@/utils/qr'

type ShareRecipeModalProps = {
  recipe: Recipe
  isMine: boolean
  visible: boolean
  onClose: () => void
}

function ShareRecipeModal({ recipe, isMine, visible, onClose }: ShareRecipeModalProps) {
  const { colors } = useTheme()
  const code = isMine ? buildSharedQrCode(recipe) : buildCatalogQrCode(recipe.id)

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.lg }}>
        <Pressable
          onPress={onClose}
          accessibilityLabel="Fermer le partage"
          style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: colors.overlay }}
        />
        <View style={{ backgroundColor: colors.surface, borderRadius: radius.xl, padding: spacing.xl, gap: spacing.lg, alignItems: 'center' }}>
          <Text variant="subtitle" align="center">
            {recipe.title}
          </Text>
          {code ? (
            <>
              {/* Toujours noir sur blanc, même en thème sombre : sinon le QR code est illisible. */}
              <View style={{ backgroundColor: '#FFFFFF', padding: spacing.md, borderRadius: radius.md }}>
                <QRCode value={code} size={260} ecl="L" color="#000000" backgroundColor="#FFFFFF" />
              </View>
              <Text variant="caption" muted align="center">
                {isMine
                  ? "Scannez ce QR code depuis l'onglet Découvrir d'un autre téléphone pour y ajouter la recette (sans la photo)."
                  : "Scannez ce QR code depuis l'onglet Découvrir de CookNote pour ouvrir la recette."}
              </Text>
            </>
          ) : (
            <Text muted align="center">
              Cette recette est trop longue pour un QR code. Utilisez « Exporter » dans Mes recettes.
            </Text>
          )}
          <Button title="Fermer" variant="secondary" onPress={onClose} style={{ alignSelf: 'stretch' }} />
        </View>
      </View>
    </Modal>
  )
}

export default ShareRecipeModal
