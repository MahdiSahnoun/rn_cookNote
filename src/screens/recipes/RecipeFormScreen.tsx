import { randomUUID } from 'expo-crypto'
import { router, useLocalSearchParams } from 'expo-router'
import { useState } from 'react'
import { Alert, View } from 'react-native'
import { useShallow } from 'zustand/react/shallow'
import Button from '@/components/atoms/Button'
import Chip from '@/components/atoms/Chip'
import Input from '@/components/atoms/Input'
import Text from '@/components/atoms/Text'
import PhotoField from '@/components/molecules/PhotoField'
import CameraModal from '@/components/organisms/CameraModal'
import IngredientsEditor from '@/components/organisms/IngredientsEditor'
import StepsEditor from '@/components/organisms/StepsEditor'
import AppLayout from '@/components/templates/AppLayout'
import { usePickImage } from '@/hooks/usePickImage'
import type { RecipeFormParams } from '@/navigation/types'
import { useFavoritesStore } from '@/store/useFavoritesStore'
import { useMyRecipes, useRecipesStore } from '@/store/useRecipesStore'
import { spacing } from '@/theme/colors'
import {
  CATEGORIES,
  CATEGORY_LABELS,
  DIFFICULTIES,
  DIFFICULTY_LABELS,
  type Category,
  type Difficulty,
  type Recipe,
  type RecipeInput,
} from '@/types/Recipe'
import {
  hasErrors,
  parsePositiveNumber,
  validateRecipeDraft,
  type IngredientDraft,
  type RecipeDraft,
  type RecipeDraftErrors,
  type StepDraft,
} from '@/utils/validators'

const newIngredient = (): IngredientDraft => ({ key: randomUUID(), name: '', quantity: '', unit: '' })
const newStep = (): StepDraft => ({ key: randomUUID(), text: '' })

// Recette existante -> brouillon (les nombres deviennent des chaînes pour les TextInput).
function toDraft(recipe: Recipe | undefined): RecipeDraft {
  if (!recipe) {
    return { title: '', durationMin: '', servings: '2', ingredients: [newIngredient()], steps: [newStep()] }
  }
  return {
    title: recipe.title,
    durationMin: String(recipe.durationMin),
    servings: String(recipe.servings),
    ingredients: recipe.ingredients.map((item) => ({ key: randomUUID(), name: item.name, quantity: String(item.quantity), unit: item.unit })),
    steps: recipe.steps.map((text) => ({ key: randomUUID(), text })),
  }
}

function RecipeFormScreen() {
  const { id } = useLocalSearchParams<RecipeFormParams>()
  const existing = useMyRecipes().find((recipe) => recipe.id === id)
  const isEdit = Boolean(existing)
  const { addRecipe, updateRecipe, deleteRecipe } = useRecipesStore(
    useShallow((state) => ({ addRecipe: state.addRecipe, updateRecipe: state.updateRecipe, deleteRecipe: state.deleteRecipe })),
  )
  const removeFavorite = useFavoritesStore((state) => state.removeFavorite)

  const [draft, setDraft] = useState<RecipeDraft>(() => toDraft(existing))
  const [category, setCategory] = useState<Category>(existing?.category ?? 'plat')
  const [difficulty, setDifficulty] = useState<Difficulty>(existing?.difficulty ?? 'facile')
  // Erreurs affichées après un premier essai, puis recalculées à chaque saisie :
  // le message disparaît dès que le champ est corrigé.
  const [submitted, setSubmitted] = useState(false)
  const errors: RecipeDraftErrors = submitted ? validateRecipeDraft(draft) : {}
  const [cameraOpen, setCameraOpen] = useState(false)
  const photo = usePickImage(existing?.image || null)

  const setField = (field: 'title' | 'durationMin' | 'servings') => (value: string) => setDraft((current) => ({ ...current, [field]: value }))

  // ── Listes dynamiques (spread + map/filter : on ne modifie jamais le state directement) ──
  const updateIngredient = (key: string, field: 'name' | 'quantity' | 'unit', value: string) =>
    setDraft((current) => ({ ...current, ingredients: current.ingredients.map((item) => (item.key === key ? { ...item, [field]: value } : item)) }))
  const addIngredient = () => setDraft((current) => ({ ...current, ingredients: [...current.ingredients, newIngredient()] }))
  const removeIngredient = (key: string) => setDraft((current) => ({ ...current, ingredients: current.ingredients.filter((item) => item.key !== key) }))

  const updateStep = (key: string, text: string) => setDraft((current) => ({ ...current, steps: current.steps.map((step) => (step.key === key ? { ...step, text } : step)) }))
  const addStep = () => setDraft((current) => ({ ...current, steps: [...current.steps, newStep()] }))
  const removeStep = (key: string) => setDraft((current) => ({ ...current, steps: current.steps.filter((step) => step.key !== key) }))

  const onSave = () => {
    setSubmitted(true)
    if (hasErrors(validateRecipeDraft(draft))) {
      Alert.alert('Formulaire incomplet', 'Vérifiez les champs signalés en rouge.')
      return
    }
    // Conversion brouillon -> RecipeInput (= Omit<Recipe, 'id'>), une fois les données valides.
    const input: RecipeInput = {
      title: draft.title.trim(),
      category,
      difficulty,
      durationMin: parsePositiveNumber(draft.durationMin) ?? 1,
      servings: parsePositiveNumber(draft.servings) ?? 1,
      image: photo.fileName ?? '',
      ingredients: draft.ingredients
        .filter((item) => item.name.trim())
        .map((item) => ({ name: item.name.trim(), quantity: parsePositiveNumber(item.quantity) ?? 1, unit: item.unit.trim() })),
      steps: draft.steps.map((step) => step.text.trim()).filter(Boolean),
    }
    if (existing) {
      updateRecipe(existing.id, input)
      router.back()
    } else {
      const created = addRecipe(input)
      if (created) router.replace({ pathname: '/recipes/recipe/[id]', params: { id: created.id } })
    }
  }

  const onDelete = () => {
    if (!existing) return
    Alert.alert('Supprimer la recette', `Supprimer « ${existing.title} » ? Cette action est définitive.`, [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: () => {
          removeFavorite(existing.id)
          deleteRecipe(existing.id)
          router.dismissTo('/recipes')
        },
      },
    ])
  }

  return (
    <AppLayout title={isEdit ? 'Modifier la recette' : 'Nouvelle recette'} showBack>
      <View style={{ gap: spacing.lg }}>
        <Input label="Titre" value={draft.title} onChangeText={setField('title')} placeholder="Ex. Omelette aux champignons" error={errors.title} />

        <View style={{ gap: spacing.sm }}>
          <Text variant="label">Catégorie</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
            {CATEGORIES.map((value) => (
              <Chip key={value} label={CATEGORY_LABELS[value]} selected={category === value} onPress={() => setCategory(value)} />
            ))}
          </View>
        </View>

        <View style={{ gap: spacing.sm }}>
          <Text variant="label">Difficulté</Text>
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            {DIFFICULTIES.map((value) => (
              <Chip key={value} label={DIFFICULTY_LABELS[value]} selected={difficulty === value} onPress={() => setDifficulty(value)} />
            ))}
          </View>
        </View>

        <View style={{ flexDirection: 'row', gap: spacing.md }}>
          <Input label="Durée (min)" value={draft.durationMin} onChangeText={setField('durationMin')} keyboardType="number-pad" error={errors.durationMin} style={{ flex: 1 }} />
          <Input label="Personnes" value={draft.servings} onChangeText={setField('servings')} keyboardType="number-pad" error={errors.servings} style={{ flex: 1 }} />
        </View>

        <PhotoField
          fileName={photo.fileName}
          busy={photo.busy}
          onTakePhoto={() => setCameraOpen(true)}
          onPickFromGallery={() => void photo.pickFromGallery()}
          onRemove={photo.clear}
        />

        <IngredientsEditor items={draft.ingredients} error={errors.ingredients} onChange={updateIngredient} onAdd={addIngredient} onRemove={removeIngredient} />
        <StepsEditor steps={draft.steps} error={errors.steps} onChange={updateStep} onAdd={addStep} onRemove={removeStep} />

        <Button title={isEdit ? 'Enregistrer les modifications' : 'Créer la recette'} icon="checkmark" onPress={onSave} />
        {isEdit ? <Button title="Supprimer la recette" icon="trash-outline" variant="danger" onPress={onDelete} /> : null}
      </View>

      <CameraModal visible={cameraOpen} onClose={() => setCameraOpen(false)} onPhotoTaken={(path) => void photo.saveFromCamera(path)} />
    </AppLayout>
  )
}

export default RecipeFormScreen
