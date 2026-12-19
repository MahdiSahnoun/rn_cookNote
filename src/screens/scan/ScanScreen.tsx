import { router, useLocalSearchParams } from 'expo-router'
import { useRef, useState } from 'react'
import { View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { CameraView, type BarcodeScanningResult } from 'expo-camera'
import Button from '@/components/atoms/Button'
import IconButton from '@/components/atoms/IconButton'
import Text from '@/components/atoms/Text'
import CameraPermissionView from '@/components/organisms/CameraPermissionView'
import { getErrorMessage } from '@/hooks/useAsync'
import { useCameraAccess } from '@/hooks/useCameraAccess'
import type { ScanParams } from '@/navigation/types'
import { RecipeNotFoundError } from '@/repositories/recipeRepository'
import { useRecipesStore } from '@/store/useRecipesStore'
import { radius, spacing } from '@/theme/colors'
import { parseRecipeQrCode } from '@/utils/qr'

type ScanState = { type: 'scanning' } | { type: 'checking' } | { type: 'error'; message: string }

function ScanScreen() {
  const insets = useSafeAreaInsets()
  const { mode = 'detail', entryId } = useLocalSearchParams<ScanParams>()
  const getRecipeById = useRecipesStore((state) => state.getRecipeById)
  const { hasPermission, canAskAgain, requestPermission, isActive } = useCameraAccess()
  const [scan, setScan] = useState<ScanState>({ type: 'scanning' })
  const busy = useRef(false)

  const handleCode = async (value: string) => {
    const recipeId = parseRecipeQrCode(value)
    if (!recipeId) {
      setScan({ type: 'error', message: "Ce QR code n'est pas un QR code CookNote." })
      return
    }
    setScan({ type: 'checking' })
    try {
      const recipe = await getRecipeById(recipeId)
      if (mode === 'journal') {
        router.dismissTo({
          pathname: '/journal/form',
          params: { scannedRecipeId: recipe.id, scannedRecipeTitle: recipe.title, scanId: String(Date.now()), ...(entryId ? { entryId } : {}) },
        })
      } else {
        router.dismissTo({ pathname: '/discover/recipe/[id]', params: { id: recipe.id } })
      }
    } catch (error) {
      setScan({
        type: 'error',
        message: error instanceof RecipeNotFoundError ? `Recette inconnue : aucune recette ne porte l'identifiant « ${error.recipeId} ».` : getErrorMessage(error),
      })
    }
  }

  const handleBarCodeScanned = (scanningResult: BarcodeScanningResult) => {
    const value = scanningResult.data
    if (!value || busy.current || scan.type !== 'scanning') return
    busy.current = true
    void handleCode(value)
  }

  const scanAgain = () => {
    busy.current = false
    setScan({ type: 'scanning' })
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      {hasPermission ? (
        <CameraView
          style={{ flex: 1 }}
          facing="back"
          barcodeScannerSettings={{
            barcodeTypes: ['qr'],
          }}
          onBarcodeScanned={scan.type === 'scanning' && isActive ? handleBarCodeScanned : undefined}
        />
      ) : (
        <CameraPermissionView canAskAgain={canAskAgain} onRequest={() => void requestPermission()} color="#FFFFFF" />
      )}

      <View style={{ position: 'absolute', top: insets.top + spacing.sm, left: spacing.md, right: spacing.md, flexDirection: 'row', alignItems: 'center' }}>
        <IconButton name="close" accessibilityLabel="Fermer le scanner" onPress={() => router.back()} color="#FFFFFF" />
        <Text variant="subtitle" color="#FFFFFF" style={{ flex: 1, textAlign: 'center', marginRight: 40 }}>
          Scanner une recette
        </Text>
      </View>

      {hasPermission ? (
        <>
          <View pointerEvents="none" style={{ position: 'absolute', top: '30%', alignSelf: 'center', width: 240, height: 240, borderRadius: radius.xl, borderWidth: 3, borderColor: '#FFFFFF' }} />
          <View style={{ position: 'absolute', left: spacing.lg, right: spacing.lg, bottom: insets.bottom + spacing.xl, gap: spacing.md, backgroundColor: 'rgba(0,0,0,0.65)', borderRadius: radius.lg, padding: spacing.lg }}>
            {scan.type === 'error' ? (
              <>
                <Text color="#FFFFFF" align="center">
                  {scan.message}
                </Text>
                <Button title="Scanner à nouveau" icon="refresh" onPress={scanAgain} />
              </>
            ) : (
              <Text color="#FFFFFF" align="center">
                {scan.type === 'checking' ? 'Recherche de la recette…' : 'Placez le QR code CookNote dans le cadre.'}
              </Text>
            )}
          </View>
        </>
      ) : null}
    </View>
  )
}

export default ScanScreen
