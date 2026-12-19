import { View } from 'react-native'
import Button from '@/components/atoms/Button'
import IconButton from '@/components/atoms/IconButton'
import Input from '@/components/atoms/Input'
import Text from '@/components/atoms/Text'
import { useTheme } from '@/theme/ThemeContext'
import { spacing } from '@/theme/colors'
import type { StepDraft } from '@/utils/validators'

type StepsEditorProps = {
  steps: StepDraft[]
  error?: string
  onChange: (key: string, text: string) => void
  onAdd: () => void
  onRemove: (key: string) => void
}

function StepsEditor({ steps, error, onChange, onAdd, onRemove }: StepsEditorProps) {
  const { colors } = useTheme()
  return (
    <View style={{ gap: spacing.sm }}>
      <Text variant="subtitle">Étapes</Text>
      {steps.map((step, index) => (
        <View key={step.key} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm }}>
          <Text variant="label" style={{ marginTop: 14, width: 18 }}>{`${index + 1}.`}</Text>
          <Input value={step.text} onChangeText={(text) => onChange(step.key, text)} placeholder="Décrire l'étape" multiline style={{ flex: 1 }} />
          <View style={{ marginTop: 4 }}>
            <IconButton name="trash-outline" accessibilityLabel="Supprimer l'étape" onPress={() => onRemove(step.key)} color={colors.danger} size={20} />
          </View>
        </View>
      ))}
      {error ? <Text variant="error">{error}</Text> : null}
      <Button title="Ajouter une étape" icon="add" variant="ghost" onPress={onAdd} compact />
    </View>
  )
}

export default StepsEditor
