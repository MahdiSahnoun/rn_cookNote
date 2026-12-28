import { router, useLocalSearchParams } from 'expo-router'
import { useCallback, useState } from 'react'
import { Alert, View } from 'react-native'
import Badge from '@/components/atoms/Badge'
import Button from '@/components/atoms/Button'
import Icon from '@/components/atoms/Icon'
import IconButton from '@/components/atoms/IconButton'
import Text from '@/components/atoms/Text'
import RecipeImage from '@/components/molecules/RecipeImage'
import SegmentedControl from '@/components/molecules/SegmentedControl'
import ServingsSelector from '@/components/molecules/ServingsSelector'
import StateView from '@/components/molecules/StateView'
import ShareRecipeModal from '@/components/organisms/ShareRecipeModal'
import AppLayout from '@/components/templates/AppLayout'
import { getErrorMessage, useAsync } from '@/hooks/useAsync'
import type { RecipeDetailParams } from '@/navigation/types'
import { RecipeNotFoundError } from '@/repositories/recipeRepository'
import { useFavoritesStore, useIsFavorite } from '@/store/useFavoritesStore'
import { useMyRecipes, useRecipesStore } from '@/store/useRecipesStore'
import { useShoppingStore } from '@/store/useShoppingStore'
import { useTheme } from '@/theme/ThemeContext'
import { radius, spacing } from '@/theme/colors'
import { CATEGORY_LABELS, DIFFICULTY_LABELS, type Recipe } from '@/types/Recipe'
import { formatQuantity, scaleQuantity } from '@/utils/scaleQuantity'

type RecipeSection = 'ingredients' | 'steps'

function RecipeContent({ recipe, isMine }: { recipe: Recipe; isMine: boolean }) {
  const { colors } = useTheme()
  const [servings, setServings] = useState(recipe.servings)
  const [section, setSection] = useState<RecipeSection>('ingredients')
  const addFromRecipe = useShoppingStore((state) => state.addFromRecipe)
  const deleteRecipe = useRecipesStore((state) => state.deleteRecipe)
  const removeFavorite = useFavoritesStore((state) => state.removeFavorite)

  const onAddToShopping = () => {
    addFromRecipe(recipe, servings)
    Alert.alert('Liste de courses', `${recipe.ingredients.length} ingrédient(s) ajouté(s) pour ${servings} personne(s).`)
  }

  const onDelete = () => {
    Alert.alert('Supprimer la recette', `Supprimer « ${recipe.title} » ? Cette action est définitive.`, [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: () => {
          removeFavorite(recipe.id)
          deleteRecipe(recipe.id)
          router.back()
        },
      },
    ])
  }

  return (
    <View style={{ gap: spacing.lg }}>
      <RecipeImage image={recipe.image} style={{ height: 220, borderRadius: radius.xl }} />
      <View style={{ gap: spacing.sm }}>
        <View style={{ flexDirection: 'row', gap: spacing.xs, flexWrap: 'wrap' }}>
          <Badge label={CATEGORY_LABELS[recipe.category]} tone="primary" />
          <Badge label={DIFFICULTY_LABELS[recipe.difficulty]} tone="accent" />
          {isMine ? <Badge label="Ma recette" /> : null}
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
          <Icon name="time-outline" size={16} color={colors.textMuted} />
          <Text muted>{`${recipe.durationMin} minutes`}</Text>
        </View>
      </View>

      <SegmentedControl
        options={[
          { value: 'ingredients', label: 'Ingrédients' },
          { value: 'steps', label: 'Étapes' },
        ]}
        value={section}
        onChange={setSection}
      />

      {section === 'ingredients' ? (
        <View style={{ gap: spacing.lg }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text variant="subtitle">Ingrédients</Text>
            <ServingsSelector value={servings} onChange={setServings} />
          </View>
          <View style={{ backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: spacing.md, gap: spacing.sm }}>
            {recipe.ingredients.map((ingredient, index) => (
              <View key={`${ingredient.name}-${index}`} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md }}>
                <Text style={{ flex: 1 }}>{ingredient.name}</Text>
                {/* Quantité recalculée à l'affichage : la recette d'origine n'est jamais modifiée. */}
                <Text variant="label">{`${formatQuantity(scaleQuantity(ingredient.quantity, recipe.servings, servings))} ${ingredient.unit}`}</Text>
              </View>
            ))}
          </View>
          <Button title="Ajouter à ma liste de courses" icon="cart-outline" onPress={onAddToShopping} />
        </View>
      ) : (
        <View style={{ gap: spacing.md }}>
          {recipe.steps.map((step, index) => (
            <View key={`step-${index}`} style={{ flexDirection: 'row', gap: spacing.md }}>
              <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
                <Text variant="label" color={colors.primaryDark}>{`${index + 1}`}</Text>
              </View>
              <Text style={{ flex: 1 }}>{step}</Text>
            </View>
          ))}
        </View>
      )}

      {isMine ? (
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          <Button title="Modifier" icon="create-outline" variant="secondary" style={{ flex: 1 }} onPress={() => router.push({ pathname: '/recipes/form', params: { id: recipe.id } })} />
          <Button title="Supprimer" icon="trash-outline" variant="danger" style={{ flex: 1 }} onPress={onDelete} />
        </View>
      ) : null}
    </View>
  )
}

function RecipeDetailScreen() {
  const { colors } = useTheme()
  const { id } = useLocalSearchParams<RecipeDetailParams>()
  const getRecipeById = useRecipesStore((state) => state.getRecipeById)
  const toggleFavorite = useFavoritesStore((state) => state.toggleFavorite)
  const isFavorite = useIsFavorite(id)
  const [sharing, setSharing] = useState(false)
  // Une recette perso est lue directement dans le store : elle se met à jour après modification.
  const myRecipe = useMyRecipes().find((recipe) => recipe.id === id)

  const task = useCallback(() => getRecipeById(id), [getRecipeById, id])
  const { status, data, error, retry } = useAsync(task)
  const recipe = myRecipe ?? data

  const renderContent = () => {
    // `key` : si la recette est modifiée, le composant repart de son nombre de personnes.
    if (recipe) return <RecipeContent key={`${recipe.id}-${recipe.servings}`} recipe={recipe} isMine={Boolean(myRecipe)} />
    if (status === 'error') {
      // RecipeNotFoundError : inutile de proposer "Réessayer", la recette n'existe pas.
      return error instanceof RecipeNotFoundError ? (
        <StateView type="empty" title="Recette introuvable" message={error.message} icon="sad-outline" actionLabel="Retour" onAction={() => router.back()} />
      ) : (
        <StateView type="error" message={getErrorMessage(error)} onRetry={retry} />
      )
    }
    return <StateView type="loading" message="Chargement de la recette…" />
  }

  return (
    <AppLayout
      title={recipe?.title ?? 'Recette'}
      showBack
      headerRight={
        recipe ? (
          <>
            <IconButton name="qr-code-outline" variant="surface" accessibilityLabel="Partager la recette par QR code" onPress={() => setSharing(true)} />
            <IconButton
              name={isFavorite ? 'heart' : 'heart-outline'}
              variant="surface"
              color={isFavorite ? colors.danger : colors.text}
              accessibilityLabel={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
              onPress={() => toggleFavorite(recipe.id)}
            />
          </>
        ) : undefined
      }
    >
      {renderContent()}
      {recipe ? <ShareRecipeModal recipe={recipe} isMine={Boolean(myRecipe)} visible={sharing} onClose={() => setSharing(false)} /> : null}
    </AppLayout>
  )
}

export default RecipeDetailScreen
