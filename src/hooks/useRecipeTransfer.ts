import { getDocumentAsync } from 'expo-document-picker'
import { File, Paths } from 'expo-file-system'
import { isAvailableAsync, shareAsync } from 'expo-sharing'
import { useCallback, useState } from 'react'
import { Alert } from 'react-native'
import { useRecipesStore } from '@/store/useRecipesStore'
import type { Recipe } from '@/types/Recipe'
import { InvalidRecipeFileError, parseRecipesFile, serializeRecipes } from '@/utils/recipeTransfer'

const EXPORT_FILE_NAME = 'cooknote-recettes.json'

// Export : fichier JSON temporaire + feuille de partage du système.
// Import : choix d'un fichier, validation, puis ajout par le store.
export function useRecipeTransfer() {
  const [busy, setBusy] = useState(false)
  const importRecipes = useRecipesStore((state) => state.importRecipes)

  const exportRecipes = useCallback(async (recipes: readonly Recipe[]) => {
    setBusy(true)
    try {
      if (!(await isAvailableAsync())) {
        Alert.alert('Export', "Le partage de fichiers n'est pas disponible sur cet appareil.")
        return
      }
      const file = new File(Paths.cache, EXPORT_FILE_NAME)
      file.create({ overwrite: true })
      await file.write(serializeRecipes(recipes))
      await shareAsync(file.uri, { mimeType: 'application/json', UTI: 'public.json', dialogTitle: 'Exporter mes recettes' })
    } catch {
      Alert.alert('Export', "Impossible d'exporter les recettes.")
    } finally {
      setBusy(false)
    }
  }, [])

  const importFromFile = useCallback(async () => {
    setBusy(true)
    try {
      // Pas de filtre strict sur application/json : certains gestionnaires de
      // fichiers Android déclarent les .json en texte ou en binaire.
      const result = await getDocumentAsync({ type: '*/*', copyToCacheDirectory: true })
      const asset = result.canceled ? undefined : result.assets[0]
      if (!asset) return
      const { recipes, invalidCount } = parseRecipesFile(await new File(asset.uri).text())
      const added = importRecipes(recipes).length
      const duplicates = recipes.length - added
      Alert.alert(
        'Import terminé',
        [
          `${added} recette(s) ajoutée(s).`,
          duplicates > 0 ? `${duplicates} déjà présente(s), ignorée(s).` : null,
          invalidCount > 0 ? `${invalidCount} invalide(s), ignorée(s).` : null,
        ]
          .filter((line) => line !== null)
          .join('\n'),
      )
    } catch (error) {
      Alert.alert('Import', error instanceof InvalidRecipeFileError ? error.message : 'Impossible de lire ce fichier.')
    } finally {
      setBusy(false)
    }
  }, [importRecipes])

  return { busy, exportRecipes, importFromFile }
}
