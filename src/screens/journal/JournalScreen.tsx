import { router } from 'expo-router'
import { FlatList, Pressable, View } from 'react-native'
import IconButton from '@/components/atoms/IconButton'
import Text from '@/components/atoms/Text'
import RatingStars from '@/components/molecules/RatingStars'
import RecipeImage from '@/components/molecules/RecipeImage'
import StateView from '@/components/molecules/StateView'
import AppLayout from '@/components/templates/AppLayout'
import { useAverageRating, useJournalEntries } from '@/store/useJournalStore'
import { useTheme } from '@/theme/ThemeContext'
import { radius, spacing } from '@/theme/colors'
import { formatDate } from '@/utils/dates'
import { formatQuantity } from '@/utils/scaleQuantity'

function JournalScreen() {
  const { colors } = useTheme()
  const entries = useJournalEntries()
  const average = useAverageRating()

  return (
    <AppLayout
      title="Carnet"
      subtitle={entries.length > 0 ? `${entries.length} plat(s) réalisé(s) · moyenne ${formatQuantity(average)}/5` : undefined}
      scroll={false}
      inTabs
      headerRight={<IconButton name="add" variant="primary" size={26} accessibilityLabel="Nouvelle entrée" onPress={() => router.push('/journal/form')} />}
    >
      <FlatList
        data={entries}
        keyExtractor={(entry) => entry.id}
        contentContainerStyle={{ flexGrow: 1, gap: spacing.md, paddingBottom: spacing.xl }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <StateView
            type="empty"
            title="Votre carnet est vide"
            message="Photographiez vos plats réalisés, notez-les et gardez vos remarques."
            icon="journal-outline"
            actionLabel="Ajouter un plat"
            onAction={() => router.push('/journal/form')}
          />
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => router.push({ pathname: '/journal/[entryId]', params: { entryId: item.id } })}
            style={({ pressed }) => ({
              flexDirection: 'row',
              gap: spacing.md,
              padding: spacing.sm,
              backgroundColor: colors.surface,
              borderRadius: radius.lg,
              borderWidth: 1,
              borderColor: colors.border,
              opacity: pressed ? 0.85 : 1,
            })}
          >
            <RecipeImage image={item.photo ?? ''} style={{ width: 84, height: 84, borderRadius: radius.md }} />
            <View style={{ flex: 1, justifyContent: 'center', gap: spacing.xs }}>
              <Text variant="subtitle" numberOfLines={1}>
                {item.recipeTitle}
              </Text>
              <Text variant="caption" muted>
                {formatDate(item.date)}
              </Text>
              <RatingStars value={item.rating} size={15} />
            </View>
          </Pressable>
        )}
      />
    </AppLayout>
  )
}

export default JournalScreen
