import { router, useLocalSearchParams } from 'expo-router'
import { useCallback } from 'react'
import StateView from '@/components/molecules/StateView'
import RecipeList from '@/components/organisms/RecipeList'
import AppLayout from '@/components/templates/AppLayout'
import { getErrorMessage, useAsync } from '@/hooks/useAsync'
import type { CategoryParams } from '@/navigation/types'
import { useRecipesStore } from '@/store/useRecipesStore'
import { CATEGORY_LABELS, type Category } from '@/types/Recipe'
import { isCategory } from '@/utils/guards'

function CategoryRecipes({ category }: { category: Category }) {
  const getRecipesByCategory = useRecipesStore((state) => state.getRecipesByCategory)
  const task = useCallback(() => getRecipesByCategory(category), [getRecipesByCategory, category])
  const { status, data, error, retry } = useAsync(task)

  return (
    <RecipeList
      recipes={data ?? []}
      status={status}
      errorMessage={getErrorMessage(error)}
      onRetry={retry}
      onPressRecipe={(recipe) => router.push({ pathname: '/discover/recipe/[id]', params: { id: recipe.id } })}
      emptyTitle="Aucune recette dans cette catégorie"
    />
  )
}

function CategoryScreen() {
  const { category } = useLocalSearchParams<CategoryParams>()
  // Le paramètre d'URL est une simple chaîne : on le valide avec la garde de type.
  const valid = isCategory(category)

  return (
    <AppLayout title={valid ? CATEGORY_LABELS[category] : 'Catégorie'} showBack scroll={false}>
      {valid ? <CategoryRecipes category={category} /> : <StateView type="empty" title="Catégorie inconnue" icon="help-circle-outline" />}
    </AppLayout>
  )
}

export default CategoryScreen
