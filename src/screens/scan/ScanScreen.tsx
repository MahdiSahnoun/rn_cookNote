import { router, useLocalSearchParams } from 'expo-router'
import { useMemo, useRef, useState } from 'react'
import { View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Camera, useCameraDevice } from 'react-native-vision-camera'
import { useBarcodeScannerOutput, type Barcode, type TargetBarcodeFormat } from 'react-native-vision-camera-barcode-scanner'
import Button from '@/components/atoms/Button'
import IconButton from '@/components/atoms/IconButton'
import Text from '@/components/atoms/Text'
import CameraPermissionView from '@/components/organisms/CameraPermissionView'
import { getErrorMessage } from '@/hooks/useAsync'
import { useCameraAccess } from '@/hooks/useCameraAccess'
import type { ScanParams } from '@/navigation/types'
import { RecipeNotFoundError } from '@/repositories/recipeRepository'
import { useMyRecipes, useRecipesStore } from '@/store/useRecipesStore'
import { radius, spacing } from '@/theme/colors'
import type { Recipe, RecipeInput } from '@/types/Recipe'
import { parseRecipeQrCode, parseSharedQrCode } from '@/utils/qr'
import { recipeSignature } from '@/utils/recipeTransfer'

// Constante hors du composant : la même référence évite de recréer le scanner à chaque rendu.
const QR_FORMATS: TargetBarcodeFormat[] = ['qr-code']

type ScanState = { type: 'scanning' } | { type: 'shared'; recipe: RecipeInput } | { type: 'checking' } | { type: 'error'; message: string }

function ScanScreen() {
  const insets = useSafeAreaInsets()
  const { mode = 'detail', entryId } = useLocalSearchParams<ScanParams>()
  const getRecipeById = useRecipesStore((state) => state.getRecipeById)
  const importRecipes = useRecipesStore((state) => state.importRecipes)
  const myRecipes = useMyRecipes()
  const { hasPermission, canAskAgain, requestPermission, isActive } = useCameraAccess()
  const [scan, setScan] = useState<ScanState>({ type: 'scanning' })
  const busy = useRef(false)

  const openRecipe = (recipe: Recipe) => {
    if (mode === 'journal') {
      router.dismissTo({
        pathname: '/journal/form',
        params: { scannedRecipeId: recipe.id, scannedRecipeTitle: recipe.title, scanId: String(Date.now()), ...(entryId ? { entryId } : {}) },
      })
    } else {
      router.dismissTo({ pathname: '/discover/recipe/[id]', params: { id: recipe.id } })
    }
  }

  // Recette partagée : si on la possède déjà, on l'ouvre au lieu de la dupliquer.
  const acceptShared = (input: RecipeInput) => {
    const signature = recipeSignature(input)
    const recipe = importRecipes([input])[0] ?? myRecipes.find((mine) => recipeSignature(mine) === signature)
    if (recipe) openRecipe(recipe)
  }

  const handleCode = async (value: string) => {
    const shared = parseSharedQrCode(value)
    if (shared) {
      setScan({ type: 'shared', recipe: shared })
      return
    }
    const recipeId = parseRecipeQrCode(value)
    if (!recipeId) {
      setScan({ type: 'error', message: "Ce QR code n'est pas un QR code CookNote." })
      return
    }
    setScan({ type: 'checking' })
    try {
      openRecipe(await getRecipeById(recipeId))
    } catch (error) {
      setScan({
        type: 'error',
        message: error instanceof RecipeNotFoundError ? `Recette inconnue : aucune recette ne porte l'identifiant « ${error.recipeId} ».` : getErrorMessage(error),
      })
    }
  }

  const handleBarcodes = (barcodes: Barcode[]) => {
    const value = barcodes[0]?.rawValue
    if (!value || busy.current || scan.type !== 'scanning') return
    busy.current = true
    void handleCode(value)
  }

  const device = useCameraDevice('back')
  const scannerOutput = useBarcodeScannerOutput({
    barcodeFormats: QR_FORMATS,
    onBarcodeScanned: handleBarcodes,
    onError: (error) => setScan({ type: 'error', message: getErrorMessage(error) }),
  })
  const outputs = useMemo(() => [scannerOutput], [scannerOutput])

  const scanAgain = () => {
    busy.current = false
    setScan({ type: 'scanning' })
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      {!hasPermission ? (
        <CameraPermissionView canAskAgain={canAskAgain} onRequest={() => void requestPermission()} color="#FFFFFF" />
      ) : device ? (
        <Camera style={{ flex: 1 }} device={device} isActive={isActive} outputs={outputs} />
      ) : (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text color="#FFFFFF">Aucune caméra disponible.</Text>
        </View>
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
            {scan.type === 'shared' ? (
              <>
                <Text color="#FFFFFF" align="center">
                  {`Recette partagée : « ${scan.recipe.title} »`}
                </Text>
                <Button title="Ajouter à mes recettes" icon="add" onPress={() => acceptShared(scan.recipe)} />
                <Button title="Annuler" variant="secondary" onPress={scanAgain} />
              </>
            ) : scan.type === 'error' ? (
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
