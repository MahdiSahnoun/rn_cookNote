import { useEffect, useState } from 'react'
import { View } from 'react-native'
import { useShallow } from 'zustand/react/shallow'
import Button from '@/components/atoms/Button'
import Input from '@/components/atoms/Input'
import Text from '@/components/atoms/Text'
import AppLayout from '@/components/templates/AppLayout'
import { useAuthStore } from '@/store/useAuthStore'
import { spacing } from '@/theme/colors'
import type { RegisterInput } from '@/types/User'
import { hasErrors, MIN_PASSWORD_LENGTH, validateRegister, type FormErrors } from '@/utils/validators'

const EMPTY_FORM: RegisterInput = { name: '', email: '', password: '', confirmPassword: '' }

function RegisterScreen() {
  const { register, status, error, resetStatus } = useAuthStore(
    useShallow((state) => ({ register: state.register, status: state.status, error: state.error, resetStatus: state.resetStatus })),
  )
  const [form, setForm] = useState<RegisterInput>(EMPTY_FORM)
  const [errors, setErrors] = useState<FormErrors<RegisterInput>>({})

  useEffect(() => {
    resetStatus()
  }, [resetStatus])

  // Validation champ par champ : chaque saisie revalide uniquement le champ modifié
  // (et la confirmation si le mot de passe change).
  const update = (field: keyof RegisterInput) => (value: string) => {
    const next = { ...form, [field]: value }
    setForm(next)
    const validation = validateRegister(next)
    setErrors((current) => ({
      ...current,
      [field]: value ? validation[field] : undefined,
      ...(field === 'password' && next.confirmPassword ? { confirmPassword: validation.confirmPassword } : {}),
    }))
  }

  const onSubmit = async () => {
    const validation = validateRegister(form)
    setErrors(validation)
    if (hasErrors(validation)) return
    await register(form)
  }

  return (
    <AppLayout title="Créer un compte" showBack>
      <View style={{ gap: spacing.lg }}>
        <Text muted>Vos données restent uniquement sur ce téléphone.</Text>
        <Input label="Nom" value={form.name} onChangeText={update('name')} placeholder="Votre prénom" autoCapitalize="words" error={errors.name} />
        <Input label="Email" value={form.email} onChangeText={update('email')} placeholder="email@exemple.com" keyboardType="email-address" autoCapitalize="none" error={errors.email} />
        <Input label="Mot de passe" value={form.password} onChangeText={update('password')} placeholder={`${MIN_PASSWORD_LENGTH} caractères minimum`} secure error={errors.password} />
        <Input label="Confirmation" value={form.confirmPassword} onChangeText={update('confirmPassword')} placeholder="Répétez le mot de passe" secure error={errors.confirmPassword} />
        {status === 'error' && error ? <Text variant="error" align="center">{error}</Text> : null}
        <Button title="S'inscrire" onPress={() => void onSubmit()} loading={status === 'loading'} />
      </View>
    </AppLayout>
  )
}

export default RegisterScreen
