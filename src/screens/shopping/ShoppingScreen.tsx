import { router } from 'expo-router'
import { useState } from 'react'
import { Alert, Pressable, SectionList, View } from 'react-native'
import { useShallow } from 'zustand/react/shallow'
import Button from '@/components/atoms/Button'
import Icon from '@/components/atoms/Icon'
import Text from '@/components/atoms/Text'
import SegmentedControl from '@/components/molecules/SegmentedControl'
import StateView from '@/components/molecules/StateView'
import AppLayout from '@/components/templates/AppLayout'
import { useMergedShoppingSections, usePurchasedCount, useShoppingSections, useShoppingStore } from '@/store/useShoppingStore'
import { useTheme } from '@/theme/ThemeContext'
import { radius, spacing } from '@/theme/colors'
import type { ShoppingLine } from '@/utils/mergeIngredients'
import { formatQuantity } from '@/utils/scaleQuantity'

type ShoppingView = 'recipe' | 'merged'

const VIEWS = [
  { value: 'recipe', label: 'Par recette' },
  { value: 'merged', label: 'Fusionnée' },
] as const

function ShoppingRow({ item, onToggle }: { item: ShoppingLine; onToggle: () => void }) {
  const { colors } = useTheme()
  return (
    <Pressable
      onPress={onToggle}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: item.checked }}
      style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md, paddingHorizontal: spacing.md, backgroundColor: colors.surface }}
    >
      <Icon name={item.checked ? 'checkbox' : 'square-outline'} size={22} color={item.checked ? colors.primary : colors.textMuted} />
      <View style={{ flex: 1 }}>
        <Text style={{ textDecorationLine: item.checked ? 'line-through' : 'none' }} muted={item.checked}>
          {item.name}
        </Text>
        {item.recipeTitles.length > 1 ? (
          <Text variant="caption" muted>
            {item.recipeTitles.join(' · ')}
          </Text>
        ) : null}
      </View>
      <Text variant="label" muted>{`${formatQuantity(item.quantity)} ${item.unit}`}</Text>
    </Pressable>
  )
}

function ShoppingScreen() {
  const { colors } = useTheme()
  const [view, setView] = useState<ShoppingView>('recipe')
  const recipeSections = useShoppingSections()
  const mergedSections = useMergedShoppingSections()
  const sections = view === 'merged' ? mergedSections : recipeSections
  // Valeur dérivée exposée par le store (sélecteur + useShallow).
  const { purchased, total } = usePurchasedCount()
  const { setItemsChecked, removeChecked, clear } = useShoppingStore(
    useShallow((state) => ({ setItemsChecked: state.setItemsChecked, removeChecked: state.removeChecked, clear: state.clear })),
  )

  const confirmClear = () =>
    Alert.alert('Vider la liste', 'Supprimer tous les articles de la liste de courses ?', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Vider', style: 'destructive', onPress: clear },
    ])

  return (
    <AppLayout title="Courses" subtitle={total > 0 ? `${purchased} / ${total} articles achetés` : undefined} scroll={false} inTabs>
      {total === 0 ? (
        <StateView
          type="empty"
          title="Votre liste est vide"
          message="Ajoutez les ingrédients d'une recette depuis sa fiche."
          icon="cart-outline"
          actionLabel="Découvrir des recettes"
          onAction={() => router.navigate('/discover')}
        />
      ) : (
        <>
          <View style={{ flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md }}>
            <Button title="Retirer les cochés" icon="checkmark-done" variant="secondary" compact style={{ flex: 1 }} onPress={removeChecked} disabled={purchased === 0} />
            <Button title="Tout vider" icon="trash-outline" variant="danger" compact style={{ flex: 1 }} onPress={confirmClear} />
          </View>
          <SegmentedControl options={VIEWS} value={view} onChange={setView} />
          <SectionList
            sections={sections}
            keyExtractor={(item) => item.key}
            stickySectionHeadersEnabled={false}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: spacing.xl }}
            renderSectionHeader={({ section }) => (
              <Text variant="label" muted style={{ marginTop: spacing.lg, marginBottom: spacing.sm, textTransform: 'uppercase' }}>
                {section.title}
              </Text>
            )}
            renderItem={({ item, index, section }) => (
              // Coins arrondis seulement en haut du premier article et en bas du dernier.
              <View
                style={{
                  overflow: 'hidden',
                  borderColor: colors.border,
                  borderWidth: 1,
                  borderTopWidth: index === 0 ? 1 : 0,
                  borderTopLeftRadius: index === 0 ? radius.md : 0,
                  borderTopRightRadius: index === 0 ? radius.md : 0,
                  borderBottomLeftRadius: index === section.data.length - 1 ? radius.md : 0,
                  borderBottomRightRadius: index === section.data.length - 1 ? radius.md : 0,
                }}
              >
                <ShoppingRow item={item} onToggle={() => setItemsChecked(item.itemIds, !item.checked)} />
              </View>
            )}
          />
        </>
      )}
    </AppLayout>
  )
}

export default ShoppingScreen
