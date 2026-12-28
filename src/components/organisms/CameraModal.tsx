import { useMemo, useState } from 'react'
import { ActivityIndicator, Alert, Modal, Pressable, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Camera, useCameraDevice, usePhotoOutput } from 'react-native-vision-camera'
import IconButton from '@/components/atoms/IconButton'
import Text from '@/components/atoms/Text'
import { useCameraAccess } from '@/hooks/useCameraAccess'
import CameraPermissionView from './CameraPermissionView'

type CameraModalProps = {
  visible: boolean
  onClose: () => void
  onPhotoTaken: (path: string) => void
}

function CameraModal({ visible, onClose, onPhotoTaken }: CameraModalProps) {
  const insets = useSafeAreaInsets()
  const { hasPermission, canAskAgain, requestPermission, isActive } = useCameraAccess(visible)
  const device = useCameraDevice('back')
  // JPEG : lisible partout (l'iPhone produit du HEIC par défaut).
  const photoOutput = usePhotoOutput({ containerFormat: 'jpeg', quality: 0.8 })
  // Tableau mémorisé : un nouveau tableau à chaque rendu reconfigurerait la caméra.
  const outputs = useMemo(() => [photoOutput], [photoOutput])
  const [capturing, setCapturing] = useState(false)

  const takePhoto = async () => {
    if (!isActive || capturing) return
    setCapturing(true)
    try {
      // Fichier temporaire : savePhoto() le copie ensuite dans le dossier documents.
      const { filePath } = await photoOutput.capturePhotoToFile({}, {})
      onPhotoTaken(filePath)
      onClose()
    } catch {
      Alert.alert('Caméra', 'La photo n’a pas pu être prise. Réessayez.')
    } finally {
      setCapturing(false)
    }
  }

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose} statusBarTranslucent>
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
        <View style={{ position: 'absolute', top: insets.top + 8, left: 12 }}>
          <IconButton name="close" accessibilityLabel="Fermer la caméra" onPress={onClose} color="#FFFFFF" />
        </View>
        {hasPermission && device ? (
          <View style={{ position: 'absolute', bottom: insets.bottom + 32, alignSelf: 'center' }}>
            <Pressable
              onPress={() => void takePhoto()}
              disabled={capturing}
              accessibilityLabel="Prendre la photo"
              style={{ width: 76, height: 76, borderRadius: 38, borderWidth: 5, borderColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' }}
            >
              {capturing ? <ActivityIndicator color="#FFFFFF" /> : <View style={{ width: 58, height: 58, borderRadius: 29, backgroundColor: '#FFFFFF' }} />}
            </Pressable>
          </View>
        ) : null}
      </View>
    </Modal>
  )
}

export default CameraModal
