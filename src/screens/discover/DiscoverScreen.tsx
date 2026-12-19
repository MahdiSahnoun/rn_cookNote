import { router } from 'expo-router'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { FlatList, View } from 'react-native'
import { useShallow } from 'zustand/react/shallow'
import Button from '@/components/atoms/Button'
import Chip from '@/components/atoms/Chip'
import IconButton from '@/components/atoms/IconButton'
import Text from '@/components/atoms/Text'
import CategoryTile from '@/components/molecules/CategoryTile'
import RecipeCard from '@/components/molecules/RecipeCard'
import SearchBar from '@/components/molecules/SearchBar'
import StateView from '@/components/molecules/StateView'
import RecipeList from '@/components/organisms/RecipeList'
import AppLayout from '@/components/templates/AppLayout'
import { getErrorMessage, useAsync } from '@/hooks/useAsync'
import { useDebounce } from '@/hooks/useDebounce'
import { useCurrentUser } from '@/store/useAuthStore'
import { useRecipesStore } from '@/store/useRecipesStore'
import { spacing } from '@/theme/colors'
import { CATEGORIES, DIFFICULTIES, DIFFICULTY_LABELS, type Difficulty, type Recipe } from '@/types/Recipe'

const DURATION_FILTERS = [15, 30, 60] as const

function openRecipe(recipe: Recipe) {
  router.push({ pathname: '/discover/recipe/[id]', params: { id: recipe.id } })
}

// ── Résultats de recherche (composant séparé : il possède son propre état asynchrone) ──
type SearchResultsProps = { query: string; difficulty: Difficulty | null; maxDuration: number | null }

function SearchResults({ query, difficulty, maxDuration }: SearchResultsProps) {
  const searchRecipes = useRecipesStore((state) => state.searchRecipes)
  // La tâche change quand la recherche (déjà "debouncée") change -> nouvelle requête.
  const task = useCallback(() => searchRecipes(query), [searchRecipes, query])
  const { status, data, error, retry } = useAsync(task)

  // Les filtres sont appliqués localement sur les résultats (filter), sans nouvelle requête.
  const results = useMemo(
    () =>
      (data ?? []).filter(
        (recipe) => (!difficulty || recipe.difficulty === difficulty) && (!maxDuration || recipe.durationMin <= maxDuration),
      ),
    [data, difficulty, maxDuration],
  )

  return (
    <RecipeList
      recipes={results}
      status={status}
      errorMessage={getErrorMessage(error)}
      onRetry={retry}
      onPressRecipe={openRecipe}
      emptyTitle="Aucun résultat"
      emptyMessage="Essayez un autre mot-clé ou retirez des filtres."
    />
  )
}

// ── Recette du jour ──
function DailyRecipe() {
  const { dailyRecipe, dailyStatus, dailyError, drawDailyRecipe } = useRecipesStore(
    useShallow((state) => ({
      dailyRecipe: state.dailyRecipe,
      dailyStatus: state.dailyStatus,
      dailyError: state.dailyError,
      drawDailyRecipe: state.drawDailyRecipe,
    })),
  )

  useEffect(() => {
    if (dailyStatus === 'idle') void drawDailyRecipe()
  }, [dailyStatus, drawDailyRecipe])

  return (
    <View style={{ gap: spacing.md }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text variant="subtitle">Recette du jour</Text>
        <Button title="Une autre" icon="shuffle" variant="ghost" compact onPress={() => void drawDailyRecipe()} disabled={dailyStatus === 'loading'} />
      </View>
      <View style={{ minHeight: 260, justifyContent: 'center' }}>
        {dailyStatus === 'error' ? (
          <StateView type="error" message={dailyError ?? 'Erreur'} onRetry={() => void drawDailyRecipe()} />
        ) : dailyStatus !== 'success' || !dailyRecipe ? (
          <StateView type="loading" />
        ) : (
          <RecipeCard recipe={dailyRecipe} layout="large" onPress={() => openRecipe(dailyRecipe)} />
        )}
      </View>
      <Text variant="subtitle" style={{ marginTop: spacing.sm }}>
        Catégories
      </Text>
    </View>
  )
}

function DiscoverScreen() {
  const user = useCurrentUser()
  const [query, setQuery] = useState('')
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null)
  const [maxDuration, setMaxDuration] = useState<number | null>(null)
  // La recherche ne part que 400 ms après la dernière frappe.
  const debouncedQuery = useDebounce(query, 400)
  const searching = debouncedQuery.trim().length > 0 || difficulty !== null || maxDuration !== null

  return (
    <AppLayout
      title={`Bonjour ${user?.name ?? ''}`}
      subtitle="Qu'est-ce qu'on cuisine aujourd'hui ?"
      scroll={false}
      inTabs
      headerRight={
        <>
          <IconButton name="qr-code-outline" accessibilityLabel="Scanner un QR code" onPress={() => router.push({ pathname: '/scan', params: { mode: 'detail' } })} />
          <IconButton name="person-circle-outline" accessibilityLabel="Profil" onPress={() => router.push('/profile')} size={26} />
        </>
      }
    >
      <View style={{ gap: spacing.sm, marginBottom: spacing.md }}>
        <SearchBar value={query} onChangeText={setQuery} />
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={[...DIFFICULTIES.map((value) => ({ key: value, kind: 'difficulty' as const, value })), ...DURATION_FILTERS.map((value) => ({ key: `d${value}`, kind: 'duration' as const, value }))]}
          keyExtractor={(item) => item.key}
          contentContainerStyle={{ gap: spacing.sm }}
          renderItem={({ item }) =>
            item.kind === 'difficulty' ? (
              <Chip label={DIFFICULTY_LABELS[item.value]} selected={difficulty === item.value} onPress={() => setDifficulty((current) => (current === item.value ? null : item.value))} />
            ) : (
              <Chip label={`≤ ${item.value} min`} selected={maxDuration === item.value} onPress={() => setMaxDuration((current) => (current === item.value ? null : item.value))} />
            )
          }
        />
      </View>

      {searching ? (
        <SearchResults query={debouncedQuery} difficulty={difficulty} maxDuration={maxDuration} />
      ) : (
        // Grille des catégories : FlatList à 2 colonnes.
        <FlatList
          data={CATEGORIES}
          numColumns={2}
          keyExtractor={(category) => category}
          ListHeaderComponent={<DailyRecipe />}
          columnWrapperStyle={{ gap: spacing.md }}
          contentContainerStyle={{ gap: spacing.md, paddingBottom: spacing.xl }}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <CategoryTile category={item} onPress={() => router.push({ pathname: '/discover/category/[category]', params: { category: item } })} />
          )}
        />
      )}
    </AppLayout>
  )
}

export default DiscoverScreen
