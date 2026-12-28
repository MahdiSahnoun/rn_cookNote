import { router } from 'expo-router'
import { useMemo, useState } from 'react'
import { View } from 'react-native'
import { useShallow } from 'zustand/react/shallow'
import Button from '@/components/atoms/Button'
import IconButton from '@/components/atoms/IconButton'
import SegmentedControl from '@/components/molecules/SegmentedControl'
import StateView from '@/components/molecules/StateView'
import RecipeList from '@/components/organisms/RecipeList'
import AppLayout from '@/components/templates/AppLayout'
import { useRecipeTransfer } from '@/hooks/useRecipeTransfer'
import { useFavoriteIds } from '@/store/useFavoritesStore'
import { useMyRecipes, useRecipesStore } from '@/store/useRecipesStore'
import { spacing } from '@/theme/colors'
import type { Recipe } from '@/types/Recipe'

type Segment = 'favorites' | 'mine'

const SEGMENTS = [
  { value: 'favorites', label: 'Favoris' },
  { value: 'mine', label: 'Créées par moi' },
] as const

function openRecipe(recipe: Recipe) {
  router.push({ pathname: '/recipes/recipe/[id]', params: { id: recipe.id } })
}

function MyRecipesScreen() {
  const [segment, setSegment] = useState<Segment>('favorites')
  const favoriteIds = useFavoriteIds()
  const myRecipes = useMyRecipes()
  const { busy, exportRecipes, importFromFile } = useRecipeTransfer()
  const { catalog, status, error, loadCatalog } = useRecipesStore(
    useShallow((state) => ({ catalog: state.catalog, status: state.status, error: state.error, loadCatalog: state.loadCatalog })),
  )

  // Les favoris ne stockent que des ids : on retrouve les recettes (catalogue + perso).
  const favorites = useMemo(() => {
    const all = new Map([...catalog, ...myRecipes].map((recipe) => [recipe.id, recipe]))
    return favoriteIds.map((id) => all.get(id)).filter((recipe): recipe is Recipe => recipe !== undefined)
  }, [catalog, myRecipes, favoriteIds])

  return (
    <AppLayout
      title="Mes recettes"
      scroll={false}
      inTabs
      headerRight={<IconButton name="add" variant="primary" size={26} accessibilityLabel="Créer une recette" onPress={() => router.push('/recipes/form')} />}
    >
      <View style={{ marginBottom: spacing.md }}>
        <SegmentedControl options={SEGMENTS} value={segment} onChange={setSegment} />
      </View>
      {segment === 'mine' ? (
        <View style={{ flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md }}>
          <Button title="Importer" icon="download-outline" variant="secondary" compact style={{ flex: 1 }} onPress={() => void importFromFile()} disabled={busy} />
          <Button title="Exporter" icon="share-outline" variant="secondary" compact style={{ flex: 1 }} onPress={() => void exportRecipes(myRecipes)} disabled={busy || myRecipes.length === 0} />
        </View>
      ) : null}
      {segment === 'favorites' ? (
        <RecipeList
          recipes={favorites}
          status={status}
          errorMessage={error ?? undefined}
          onRetry={() => void loadCatalog()}
          onPressRecipe={openRecipe}
          emptyTitle="Pas encore de favoris"
          emptyMessage="Touchez le cœur d'une recette pour la retrouver ici."
        />
      ) : myRecipes.length === 0 ? (
        <StateView type="empty" title="Aucune recette créée" message="Partagez vos propres recettes de cuisine." icon="book-outline" actionLabel="Créer une recette" onAction={() => router.push('/recipes/form')} />
      ) : (
        <RecipeList recipes={myRecipes} onPressRecipe={openRecipe} />
      )}
    </AppLayout>
  )
}

export default MyRecipesScreen
