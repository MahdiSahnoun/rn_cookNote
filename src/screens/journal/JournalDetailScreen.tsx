import { router, useLocalSearchParams } from 'expo-router'
import { Alert, View } from 'react-native'
import Button from '@/components/atoms/Button'
import Text from '@/components/atoms/Text'
import RatingStars from '@/components/molecules/RatingStars'
import RecipeImage from '@/components/molecules/RecipeImage'
import StateView from '@/components/molecules/StateView'
import AppLayout from '@/components/templates/AppLayout'
import type { JournalDetailParams } from '@/navigation/types'
import { useJournalEntry, useJournalStore } from '@/store/useJournalStore'
import { useTheme } from '@/theme/ThemeContext'
import { radius, spacing } from '@/theme/colors'
import { formatDate } from '@/utils/dates'

function JournalDetailScreen() {
  const { colors } = useTheme()
  const { entryId } = useLocalSearchParams<JournalDetailParams>()
  const entry = useJournalEntry(entryId)
  const deleteEntry = useJournalStore((state) => state.deleteEntry)

  if (!entry) {
    return (
      <AppLayout title="Carnet" showBack>
        <StateView type="empty" title="Entrée introuvable" icon="help-circle-outline" actionLabel="Retour" onAction={() => router.back()} />
      </AppLayout>
    )
  }

  const onDelete = () =>
    Alert.alert('Supprimer cette entrée', 'La photo et le commentaire seront supprimés.', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: () => {
          router.back()
          deleteEntry(entry.id)
        },
      },
    ])

  return (
    <AppLayout title={entry.recipeTitle} subtitle={formatDate(entry.date)} showBack>
      <View style={{ gap: spacing.lg }}>
        <RecipeImage image={entry.photo ?? ''} style={{ height: 260, borderRadius: radius.xl }} />
        <View style={{ gap: spacing.sm }}>
          <Text variant="label">Ma note</Text>
          <RatingStars value={entry.rating} size={26} />
        </View>
        <View style={{ gap: spacing.sm, backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.md, borderWidth: 1, borderColor: colors.border }}>
          <Text variant="label">Commentaire</Text>
          <Text muted={!entry.comment}>{entry.comment || 'Aucun commentaire.'}</Text>
        </View>
        <Button title="Voir la recette" icon="book-outline" variant="secondary" onPress={() => router.push({ pathname: '/discover/recipe/[id]', params: { id: entry.recipeId } })} />
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          <Button title="Modifier" icon="create-outline" style={{ flex: 1 }} onPress={() => router.push({ pathname: '/journal/form', params: { entryId: entry.id } })} />
          <Button title="Supprimer" icon="trash-outline" variant="danger" style={{ flex: 1 }} onPress={onDelete} />
        </View>
      </View>
    </AppLayout>
  )
}

export default JournalDetailScreen
