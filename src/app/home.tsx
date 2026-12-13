import AtomText from "@/components/atomic-design/atoms/atomText"
import MoleculeButton from "@/components/atomic-design/molecules/moleculeButton"
import OrganismCamera from "@/components/atomic-design/organism/organismCamera"
import AppLayout from "@/components/atomic-design/templates/appLayout"
import { useTranslation } from "@/hooks/useTranslation"
import { useAuth } from "@/store/useAuth"
import { Image } from "expo-image"
import { Redirect, router } from "expo-router"
import { useState } from "react"
import { View } from "react-native"

function Home() {
    const t = useTranslation()
    const { hydrated, isAuthenticated, logout } = useAuth()
    const [photoUri, setPhotoUri] = useState<string | null>(null)

    if (!hydrated) return null
    if (!isAuthenticated) return <Redirect href="/login" />

    const onLogout = () => {
        logout()
        router.replace("/login")
    }

    return <AppLayout behavior="fixed">
        <View style={{ flex: 1, gap: 16, paddingVertical: 16 }}>
            <AtomText text={t("home.title")} variant="title" position="center" />
            {photoUri
                ? <View style={{ flex: 1, gap: 12 }}>
                    <Image
                        source={{ uri: photoUri }}
                        style={{ flex: 1, borderRadius: 12 }}
                        contentFit="cover"
                    />
                    <MoleculeButton text={t("camera.retake")} onPress={() => setPhotoUri(null)} />
                </View>
                : <OrganismCamera onPhotoTaken={setPhotoUri} />
            }
            <MoleculeButton text={t("home.logout")} type="return" onPress={onLogout} />
        </View>
    </AppLayout>
}

export default Home
