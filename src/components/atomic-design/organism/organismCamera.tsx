import AtomText from "@/components/atomic-design/atoms/atomText"
import MoleculeButton from "@/components/atomic-design/molecules/moleculeButton"
import { useTranslation } from "@/hooks/useTranslation"
import { OrganismCameraProps } from "@/types/organismcamera.types"
import { CameraView, useCameraPermissions } from "expo-camera"
import { useIsFocused } from "expo-router"
import { useEffect, useRef, useState } from "react"
import { AppState, Linking, Platform, View } from "react-native"

function OrganismCamera(props: OrganismCameraProps) {
    const { onPhotoTaken } = props
    const t = useTranslation()
    const [permission, requestPermission] = useCameraPermissions()
    const cameraRef = useRef<CameraView>(null)
    const isFocused = useIsFocused()
    const [appState, setAppState] = useState(AppState.currentState)
    const [ready, setReady] = useState(false)
    const [mountError, setMountError] = useState(false)
    const [capturing, setCapturing] = useState(false)

    useEffect(() => {
        const sub = AppState.addEventListener("change", setAppState)
        return () => sub.remove()
    }, [])

    useEffect(() => {
        if (permission && !permission.granted && permission.canAskAgain) requestPermission()
    }, [permission, requestPermission])

    // Permission state is still loading.
    if (!permission) return null

    if (!permission.granted) {
        const canAsk = permission.canAskAgain || Platform.OS === "web"
        return <View style={{ flex: 1, justifyContent: "center", gap: 12 }}>
            <AtomText text={t("camera.permission")} position="center" />
            <MoleculeButton
                text={t(canAsk ? "camera.allow" : "camera.settings")}
                onPress={canAsk ? requestPermission : () => Linking.openSettings()}
            />
        </View>
    }

    if (mountError) {
        return <View style={{ flex: 1, justifyContent: "center" }}>
            <AtomText text={t("camera.noDevice")} position="center" variant="error" />
        </View>
    }

    const onCapture = async () => {
        if (!cameraRef.current || !ready) return
        setCapturing(true)
        try {
            const photo = await cameraRef.current.takePictureAsync({ quality: 0.8 })
            onPhotoTaken?.(photo.uri)
        } catch (e) {
            console.warn("Camera capture failed", e)
        } finally {
            setCapturing(false)
        }
    }

    return <View style={{ flex: 1, gap: 12 }}>
        <View style={{ flex: 1, borderRadius: 12, overflow: "hidden" }}>
            <CameraView
                ref={cameraRef}
                style={[{ flex: 1 }]}
                facing="back"
                active={isFocused && appState === "active"}
                onCameraReady={() => setReady(true)}
                onMountError={(e) => {
                    console.warn("Camera error", e.message)
                    setMountError(true)
                }}
            />
        </View>
        <MoleculeButton
            text={t("camera.capture")}
            onPress={onCapture}
            loading={capturing}
            disabled={!ready}
        />
    </View>
}

export default OrganismCamera
