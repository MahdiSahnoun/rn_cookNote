import { useIsFocused } from 'expo-router'
import { useEffect, useState } from 'react'
import { AppState } from 'react-native'
import { useCameraPermission } from 'react-native-vision-camera'

// Permission caméra (VisionCamera) + état actif : la caméra ne tourne que si
// l'écran est affiché ET l'app au premier plan (batterie, vie privée).
export function useCameraAccess(visible = true) {
  // canRequestPermission est faux après un refus : le système ne repose plus la
  // question, il faut passer par les réglages. Le statut est relu au retour dans l'app.
  const { hasPermission, canRequestPermission, requestPermission } = useCameraPermission()
  const isFocused = useIsFocused()
  const [appActive, setAppActive] = useState(AppState.currentState === 'active')

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => setAppActive(state === 'active'))
    return () => subscription.remove()
  }, [])

  useEffect(() => {
    if (visible && canRequestPermission) void requestPermission()
  }, [visible, canRequestPermission, requestPermission])

  return {
    hasPermission,
    canAskAgain: canRequestPermission,
    requestPermission,
    isActive: visible && isFocused && appActive && hasPermission,
  }
}
