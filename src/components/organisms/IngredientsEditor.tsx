import { View } from 'react-native'
import Button from '@/components/atoms/Button'
import IconButton from '@/components/atoms/IconButton'
import Input from '@/components/atoms/Input'
import Text from '@/components/atoms/Text'
import { useTheme } from '@/theme/ThemeContext'
import { spacing } from '@/theme/colors'
import type { IngredientDraft } from '@/utils/validators'

type IngredientsEditorProps = {
  items: IngredientDraft[]
  error?: string
  onChange: (key: string, field: 'name' | 'quantity' | 'unit', value: string) => void
  onAdd: () => void
  onRemove: (key: string) => void
}

// Liste dynamique : chaque ligne a une `key` stable (pas l'index),
// sinon React mélangerait les champs après une suppression.
function IngredientsEditor({ items, error, onChange, onAdd, onRemove }: IngredientsEditorProps) {
  const { colors } = useTheme()
  return (
    <View style={{ gap: spacing.sm }}>
      <Text variant="subtitle">Ingrédients</Text>
      {items.map((item) => (
        <View key={item.key} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
          <Input value={item.name} onChangeText={(text) => onChange(item.key, 'name', text)} placeholder="Ingrédient" style={{ flex: 3 }} />
          <Input value={item.quantity} onChangeText={(text) => onChange(item.key, 'quantity', text)} placeholder="Qté" keyboardType="decimal-pad" style={{ flex: 1.4 }} />
          <Input value={item.unit} onChangeText={(text) => onChange(item.key, 'unit', text)} placeholder="Unité" autoCapitalize="none" style={{ flex: 1.6 }} />
          <IconButton name="trash-outline" accessibilityLabel="Supprimer l'ingrédient" onPress={() => onRemove(item.key)} color={colors.danger} size={20} />
        </View>
      ))}
      {error ? <Text variant="error">{error}</Text> : null}
      <Button title="Ajouter un ingrédient" icon="add" variant="ghost" onPress={onAdd} compact />
    </View>
  )
}

export default IngredientsEditor
