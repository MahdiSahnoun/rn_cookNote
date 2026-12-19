import { Alert, Switch, View } from 'react-native'
import { useShallow } from 'zustand/react/shallow'
import Button from '@/components/atoms/Button'
import Icon, { type IconName } from '@/components/atoms/Icon'
import Text from '@/components/atoms/Text'
import RatingStars from '@/components/molecules/RatingStars'
import AppLayout from '@/components/templates/AppLayout'
import { useDeleteAccount } from '@/hooks/useDeleteAccount'
import { useAuthStore, useCurrentUser } from '@/store/useAuthStore'
import { useFavoriteIds } from '@/store/useFavoritesStore'
import { useAverageRating, useJournalEntries } from '@/store/useJournalStore'
import { useMyRecipes, useRecipesStore } from '@/store/useRecipesStore'
import { useTheme } from '@/theme/ThemeContext'
import { radius, spacing } from '@/theme/colors'
import { formatQuantity } from '@/utils/scaleQuantity'

function StatCard({ icon, value, label }: { icon: IconName; value: string; label: string }) {
  const { colors } = useTheme()
  return (
    <View style={{ flexBasis: '47%', flexGrow: 1, backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: spacing.md, gap: spacing.xs }}>
      <Icon name={icon} size={20} color={colors.primary} />
      <Text variant="title">{value}</Text>
      <Text variant="caption" muted>
        {label}
      </Text>
    </View>
  )
}

function SettingRow({ icon, label, description, value, onChange }: { icon: IconName; label: string; description?: string; value: boolean; onChange: (value: boolean) => void }) {
  const { colors } = useTheme()
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md }}>
      <Icon name={icon} size={22} color={colors.textMuted} />
      <View style={{ flex: 1 }}>
        <Text variant="label">{label}</Text>
        {description ? (
          <Text variant="caption" muted>
            {description}
          </Text>
        ) : null}
      </View>
      <Switch value={value} onValueChange={onChange} trackColor={{ true: colors.primary, false: colors.border }} thumbColor={colors.surface} />
    </View>
  )
}

function ProfileScreen() {
  const { colors, isDark, toggleTheme } = useTheme()
  const user = useCurrentUser()
  const logout = useAuthStore((state) => state.logout)
  const deleteAccount = useDeleteAccount()
  const favoritesCount = useFavoriteIds().length
  const createdCount = useMyRecipes().length
  const cookedCount = useJournalEntries().length
  const average = useAverageRating()
  const { simulateErrors, setSimulateErrors } = useRecipesStore(
    useShallow((state) => ({ simulateErrors: state.simulateErrors, setSimulateErrors: state.setSimulateErrors })),
  )

  const confirmDelete = () =>
    Alert.alert('Supprimer mon compte', 'Votre compte, vos recettes, favoris, courses et carnet seront définitivement supprimés.', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Supprimer', style: 'destructive', onPress: deleteAccount },
    ])

  return (
    <AppLayout title="Profil" showBack>
      <View style={{ gap: spacing.xl }}>
        <View style={{ alignItems: 'center', gap: spacing.sm }}>
          <View style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
            <Text variant="hero" color={colors.primary}>
              {user?.name.charAt(0).toUpperCase() ?? '?'}
            </Text>
          </View>
          <Text variant="title">{user?.name ?? ''}</Text>
          <Text muted>{user?.email ?? ''}</Text>
        </View>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }}>
          <StatCard icon="heart-outline" value={String(favoritesCount)} label="Favoris" />
          <StatCard icon="book-outline" value={String(createdCount)} label="Recettes créées" />
          <StatCard icon="restaurant-outline" value={String(cookedCount)} label="Plats réalisés" />
          <View style={{ flexBasis: '47%', flexGrow: 1, backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: spacing.md, gap: spacing.xs }}>
            <RatingStars value={average} size={16} />
            <Text variant="title">{cookedCount > 0 ? `${formatQuantity(average)}/5` : '–'}</Text>
            <Text variant="caption" muted>
              Note moyenne
            </Text>
          </View>
        </View>

        <View style={{ backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, paddingHorizontal: spacing.md }}>
          <SettingRow icon="moon-outline" label="Mode sombre" value={isDark} onChange={toggleTheme} />
          <View style={{ height: 1, backgroundColor: colors.border }} />
          <SettingRow
            icon="bug-outline"
            label="Simuler des erreurs"
            description="Une requête sur trois échoue (démonstration des états d'erreur)."
            value={simulateErrors}
            onChange={setSimulateErrors}
          />
        </View>

        <View style={{ gap: spacing.sm }}>
          <Button title="Se déconnecter" icon="log-out-outline" variant="secondary" onPress={logout} />
          <Button title="Supprimer mon compte" variant="danger" onPress={confirmDelete} />
        </View>
      </View>
    </AppLayout>
  )
}

export default ProfileScreen
