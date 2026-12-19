import { router, useLocalSearchParams } from 'expo-router'
import { useMemo, useState } from 'react'
import { Alert, FlatList, Modal, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useShallow } from 'zustand/react/shallow'
import Button from '@/components/atoms/Button'
import IconButton from '@/components/atoms/IconButton'
import Input from '@/components/atoms/Input'
import Text from '@/components/atoms/Text'
import PhotoField from '@/components/molecules/PhotoField'
import RatingStars from '@/components/molecules/RatingStars'
import RecipeCard from '@/components/molecules/RecipeCard'
import SearchBar from '@/components/molecules/SearchBar'
import StateView from '@/components/molecules/StateView'
import CameraModal from '@/components/organisms/CameraModal'
import AppLayout from '@/components/templates/AppLayout'
import { usePickImage } from '@/hooks/usePickImage'
import type { JournalFormParams } from '@/navigation/types'
import { matchesSearch } from '@/utils/search'
import { useJournalEntry, useJournalStore } from '@/store/useJournalStore'
import { useMyRecipes, useRecipesStore } from '@/store/useRecipesStore'
import { useTheme } from '@/theme/ThemeContext'
import { radius, spacing } from '@/theme/colors'
import type { JournalEntryInput, Rating } from '@/types/JournalEntry'
import type { Recipe } from '@/types/Recipe'
import { parseInputDate, toInputDate } from '@/utils/dates'

type SelectedRecipe = { id: string; title: string }

// ── Choix de la recette dans une liste (Modal) ──
function RecipePickerModal({ visible, onClose, onSelect }: { visible: boolean; onClose: () => void; onSelect: (recipe: Recipe) => void }) {
  const { colors } = useTheme()
  const insets = useSafeAreaInsets()
  const [query, setQuery] = useState('')
  const myRecipes = useMyRecipes()
  const { catalog, status, error, loadCatalog } = useRecipesStore(
    useShallow((state) => ({ catalog: state.catalog, status: state.status, error: state.error, loadCatalog: state.loadCatalog })),
  )
  const recipes = useMemo(() => [...myRecipes, ...catalog].filter((recipe) => matchesSearch(recipe, query)), [myRecipes, catalog, query])

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top, paddingHorizontal: spacing.lg }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: spacing.sm }}>
          <Text variant="title">Choisir une recette</Text>
          <IconButton name="close" accessibilityLabel="Fermer" onPress={onClose} />
        </View>
        <SearchBar value={query} onChangeText={setQuery} />
        {status === 'error' ? (
          <StateView type="error" message={error ?? 'Erreur'} onRetry={() => void loadCatalog()} />
        ) : status !== 'success' ? (
          <StateView type="loading" />
        ) : (
          <FlatList
            data={recipes}
            keyExtractor={(recipe) => recipe.id}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ gap: spacing.md, paddingVertical: spacing.md, paddingBottom: insets.bottom + spacing.lg }}
            renderItem={({ item }) => <RecipeCard recipe={item} onPress={() => onSelect(item)} />}
            ListEmptyComponent={<StateView type="empty" title="Aucune recette" />}
          />
        )}
      </View>
    </Modal>
  )
}

function JournalFormScreen() {
  const { colors } = useTheme()
  const { entryId, scannedRecipeId, scannedRecipeTitle, scanId } = useLocalSearchParams<JournalFormParams>()
  const existing = useJournalEntry(entryId)
  const { addEntry, updateEntry } = useJournalStore(useShallow((state) => ({ addEntry: state.addEntry, updateEntry: state.updateEntry })))

  const [recipe, setRecipe] = useState<SelectedRecipe | null>(existing ? { id: existing.recipeId, title: existing.recipeTitle } : null)
  const [dateText, setDateText] = useState(toInputDate(existing?.date ?? new Date().toISOString()))
  const [rating, setRating] = useState<Rating>(existing?.rating ?? 4)
  const [comment, setComment] = useState(existing?.comment ?? '')
  const [pickerOpen, setPickerOpen] = useState(false)
  const [cameraOpen, setCameraOpen] = useState(false)
  const [errors, setErrors] = useState<{ recipe?: string; date?: string }>({})
  const photo = usePickImage(existing?.photo ?? null)

  // Retour de l'écran de scan : il renvoie l'id et le titre de la recette trouvée,
  // plus un identifiant de scan (scanId) pour ne traiter chaque scan qu'une seule fois.
  // (Ajustement d'état pendant le rendu, recommandé par React plutôt qu'un useEffect.)
  const [handledScanId, setHandledScanId] = useState<string | undefined>(undefined)
  if (scanId && scanId !== handledScanId && scannedRecipeId && scannedRecipeTitle) {
    setHandledScanId(scanId)
    setRecipe({ id: scannedRecipeId, title: scannedRecipeTitle })
    setErrors((current) => ({ ...current, recipe: undefined }))
  }

  const onSave = () => {
    const date = parseInputDate(dateText)
    const validation = {
      recipe: recipe ? undefined : 'Choisissez la recette réalisée.',
      date: date ? undefined : 'Date invalide (format JJ/MM/AAAA, pas dans le futur).',
    }
    setErrors(validation)
    if (!recipe || !date) return

    const input: JournalEntryInput = { recipeId: recipe.id, recipeTitle: recipe.title, photo: photo.fileName, date, rating, comment: comment.trim() }
    if (existing) {
      updateEntry(existing.id, input)
    } else {
      addEntry(input)
    }
    router.back()
  }

  return (
    <AppLayout title={existing ? "Modifier l'entrée" : 'Nouveau plat réalisé'} showBack>
      <View style={{ gap: spacing.lg }}>
        <View style={{ gap: spacing.sm }}>
          <Text variant="label">Recette réalisée</Text>
          <View style={{ padding: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: errors.recipe ? colors.danger : colors.border, backgroundColor: colors.surface }}>
            <Text muted={!recipe}>{recipe?.title ?? 'Aucune recette sélectionnée'}</Text>
          </View>
          {errors.recipe ? <Text variant="error">{errors.recipe}</Text> : null}
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            <Button title="Choisir" icon="list-outline" variant="secondary" compact style={{ flex: 1 }} onPress={() => setPickerOpen(true)} />
            <Button
              title="Scanner un QR"
              icon="qr-code-outline"
              variant="secondary"
              compact
              style={{ flex: 1 }}
              onPress={() => router.push({ pathname: '/scan', params: { mode: 'journal', ...(entryId ? { entryId } : {}) } })}
            />
          </View>
        </View>

        <PhotoField fileName={photo.fileName} busy={photo.busy} onTakePhoto={() => setCameraOpen(true)} onPickFromGallery={() => void photo.pickFromGallery()} onRemove={photo.clear} />

        <Input label="Date" value={dateText} onChangeText={setDateText} placeholder="JJ/MM/AAAA" keyboardType="numbers-and-punctuation" error={errors.date} />

        <View style={{ gap: spacing.sm }}>
          <Text variant="label">Note</Text>
          <RatingStars value={rating} onChange={setRating} size={32} />
        </View>

        <Input label="Commentaire" value={comment} onChangeText={setComment} placeholder="Ce que j'ai changé, ce que je referais…" multiline />

        <Button title="Enregistrer" icon="checkmark" onPress={onSave} />
      </View>

      <RecipePickerModal
        visible={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(selected) => {
          setRecipe({ id: selected.id, title: selected.title })
          setErrors((current) => ({ ...current, recipe: undefined }))
          setPickerOpen(false)
        }}
      />
      <CameraModal
        visible={cameraOpen}
        onClose={() => setCameraOpen(false)}
        onPhotoTaken={(path) => {
          photo.saveFromCamera(path).catch(() => Alert.alert('Photo', "Impossible d'enregistrer la photo."))
        }}
      />
    </AppLayout>
  )
}

export default JournalFormScreen
