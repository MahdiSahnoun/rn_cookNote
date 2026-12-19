import type { ReactElement } from 'react'
import { FlatList, View } from 'react-native'
import RecipeCard from '@/components/molecules/RecipeCard'
import StateView from '@/components/molecules/StateView'
import { spacing } from '@/theme/colors'
import type { Recipe } from '@/types/Recipe'
import type { AsyncStatus } from '@/types/Status'

type RecipeListProps = {
  recipes: readonly Recipe[]
  onPressRecipe: (recipe: Recipe) => void
  status?: AsyncStatus
  errorMessage?: string
  onRetry?: () => void
  emptyTitle?: string
  emptyMessage?: string
  header?: ReactElement
}

// Liste de recettes qui gère elle-même les états chargement / erreur / vide.
function RecipeList({
  recipes,
  onPressRecipe,
  status = 'success',
  errorMessage = 'Une erreur est survenue.',
  onRetry,
  emptyTitle = 'Aucune recette',
  emptyMessage,
  header,
}: RecipeListProps) {
  const renderEmpty = () => {
    if (status === 'loading' || status === 'idle') return <StateView type="loading" />
    if (status === 'error' && onRetry) return <StateView type="error" message={errorMessage} onRetry={onRetry} />
    return <StateView type="empty" title={emptyTitle} message={emptyMessage} icon="search-outline" />
  }

  // Pendant un chargement ou une erreur, on n'affiche pas d'anciens résultats.
  const data = status === 'success' ? recipes : []

  return (
    <FlatList
      data={data}
      keyExtractor={(recipe) => recipe.id}
      renderItem={({ item }) => <RecipeCard recipe={item} onPress={() => onPressRecipe(item)} />}
      ItemSeparatorComponent={() => <View style={{ height: spacing.md }} />}
      ListHeaderComponent={header}
      ListEmptyComponent={renderEmpty}
      contentContainerStyle={{ flexGrow: 1, paddingBottom: spacing.xl }}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    />
  )
}

export default RecipeList
