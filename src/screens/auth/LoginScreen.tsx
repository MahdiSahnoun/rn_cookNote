import { Link } from 'expo-router'
import { useEffect, useState } from 'react'
import { View } from 'react-native'
import Button from '@/components/atoms/Button'
import Input from '@/components/atoms/Input'
import Text from '@/components/atoms/Text'
import AppLayout from '@/components/templates/AppLayout'
import { useShallow } from 'zustand/react/shallow'
import { useAuthStore } from '@/store/useAuthStore'
import { useTheme } from '@/theme/ThemeContext'
import { radius, spacing } from '@/theme/colors'
import type { LoginInput } from '@/types/User'
import { hasErrors, validateLogin, type FormErrors } from '@/utils/validators'
import Icon from '@/components/atoms/Icon'

function LoginScreen() {
  const { colors } = useTheme()
  // useShallow : on lit plusieurs valeurs, le composant ne se re-rend que si l'une d'elles change.
  const { login, status, error, resetStatus } = useAuthStore(
    useShallow((state) => ({ login: state.login, status: state.status, error: state.error, resetStatus: state.resetStatus })),
  )
  const [form, setForm] = useState<LoginInput>({ email: '', password: '' })
  const [errors, setErrors] = useState<FormErrors<LoginInput>>({})

  // On efface une ancienne erreur (ex. venant de l'inscription) en arrivant sur l'écran.
  useEffect(() => {
    resetStatus()
  }, [resetStatus])

  const update = (field: keyof LoginInput) => (value: string) => {
    setForm((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  const onSubmit = async () => {
    const validation = validateLogin(form)
    setErrors(validation)
    if (hasErrors(validation)) return
    // En cas de succès, la navigation se fait seule : le layout racine
    // voit currentUserId changer et bascule vers la partie privée.
    await login(form)
  }

  return (
    <AppLayout>
      <View style={{ flex: 1, justifyContent: 'center', gap: spacing.lg }}>
        <View style={{ alignItems: 'center', gap: spacing.sm, marginBottom: spacing.lg }}>
          <View style={{ width: 72, height: 72, borderRadius: radius.xl, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="restaurant" size={34} color={colors.onPrimary} />
          </View>
          <Text variant="hero">CookNote</Text>
          <Text muted align="center">
            Cuisiner bien, même avec un petit budget.
          </Text>
        </View>
        <Input label="Email" value={form.email} onChangeText={update('email')} placeholder="email@exemple.com" keyboardType="email-address" autoCapitalize="none" error={errors.email} />
        <Input label="Mot de passe" value={form.password} onChangeText={update('password')} placeholder="Votre mot de passe" secure error={errors.password} />
        {status === 'error' && error ? <Text variant="error" align="center">{error}</Text> : null}
        <Button title="Se connecter" onPress={() => void onSubmit()} loading={status === 'loading'} />
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: spacing.xs }}>
          <Text muted>Pas encore de compte ?</Text>
          <Link href="/register">
            <Text variant="label" color={colors.primary}>
              Créer un compte
            </Text>
          </Link>
        </View>
      </View>
    </AppLayout>
  )
}

export default LoginScreen
