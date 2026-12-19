import { useIsFocused } from 'expo-router'
import { useEffect, useState } from 'react'
import { AppState } from 'react-native'
import { useCameraPermissions } from 'expo-camera'

export function useCameraAccess(visible = true) {
  const [permission, requestPermission] = useCameraPermissions()
  const isFocused = useIsFocused()
  const [appActive, setAppActive] = useState(AppState.currentState === 'active')

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => setAppActive(state === 'active'))
    return () => subscription.remove()
  }, [])

  useEffect(() => {
    if (visible && permission && !permission.granted && permission.canAskAgain) {
      void requestPermission()
    }
  }, [visible, permission, requestPermission])

  const hasPermission = permission?.granted ?? false
  const canAskAgain = permission?.canAskAgain ?? true

  return {
    hasPermission,
    canAskAgain,
    requestPermission: async () => {
      await requestPermission()
    },
    isActive: visible && isFocused && appActive && hasPermission,
  }
}
