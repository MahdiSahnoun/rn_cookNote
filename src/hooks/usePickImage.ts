import { launchImageLibraryAsync, requestMediaLibraryPermissionsAsync } from 'expo-image-picker'
import { useCallback, useState } from 'react'
import { Alert } from 'react-native'
import { savePhoto } from '@/utils/photoStorage'

// Gère la photo d'un formulaire : sélection dans la galerie, ou photo
// renvoyée par la caméra (CameraModal). Dans les deux cas, le fichier est
// copié dans le dossier documents et on ne garde que son nom.
export function usePickImage(initialFileName: string | null) {
  const [fileName, setFileName] = useState<string | null>(initialFileName)
  const [busy, setBusy] = useState(false)

  const persist = useCallback(async (sourceUri: string) => {
    setBusy(true)
    try {
      setFileName(await savePhoto(sourceUri))
    } catch {
      Alert.alert('Photo', "Impossible d'enregistrer la photo.")
    } finally {
      setBusy(false)
    }
  }, [])

  const pickFromGallery = useCallback(async () => {
    const permission = await requestMediaLibraryPermissionsAsync()
    if (!permission.granted) {
      Alert.alert('Galerie', "L'accès à la galerie a été refusé. Vous pouvez l'autoriser dans les réglages.")
      return
    }
    const result = await launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [4, 3], quality: 0.8 })
    const asset = result.canceled ? undefined : result.assets[0]
    if (asset) await persist(asset.uri)
  }, [persist])

  const clear = useCallback(() => setFileName(null), [])

  return { fileName, busy, pickFromGallery, saveFromCamera: persist, clear }
}
