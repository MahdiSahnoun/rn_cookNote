import { useState } from 'react'
import { Pressable, TextInput, View, type KeyboardTypeOptions, type StyleProp, type ViewStyle } from 'react-native'
import { useTheme } from '@/theme/ThemeContext'
import { radius, spacing } from '@/theme/colors'
import Icon from './Icon'
import Text from './Text'

type InputProps = {
  value: string
  onChangeText: (text: string) => void
  label?: string
  placeholder?: string
  error?: string
  secure?: boolean
  keyboardType?: KeyboardTypeOptions
  autoCapitalize?: 'none' | 'sentences' | 'words'
  multiline?: boolean
  style?: StyleProp<ViewStyle>
}

function Input({
  value,
  onChangeText,
  label,
  placeholder,
  error,
  secure = false,
  keyboardType,
  autoCapitalize = 'sentences',
  multiline = false,
  style,
}: InputProps) {
  const { colors } = useTheme()
  const [focused, setFocused] = useState(false)
  // Bouton « Afficher le mot de passe » : inverse secureTextEntry.
  const [hidden, setHidden] = useState(true)

  return (
    <View style={[{ gap: spacing.xs }, style]}>
      {label ? <Text variant="label">{label}</Text> : null}
      <View
        style={{
          flexDirection: 'row',
          alignItems: multiline ? 'flex-start' : 'center',
          borderWidth: 1,
          borderColor: error ? colors.danger : focused ? colors.primary : colors.border,
          borderRadius: radius.md,
          backgroundColor: colors.surface,
          paddingHorizontal: spacing.md,
        }}
      >
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          secureTextEntry={secure && hidden}
          keyboardType={keyboardType}
          autoCapitalize={secure ? 'none' : autoCapitalize}
          autoCorrect={!secure}
          multiline={multiline}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={{
            flex: 1,
            minHeight: multiline ? 96 : 48,
            paddingVertical: spacing.md,
            fontSize: 15,
            color: colors.text,
            textAlignVertical: multiline ? 'top' : 'center',
          }}
        />
        {secure ? (
          <Pressable
            onPress={() => setHidden((value) => !value)}
            hitSlop={8}
            accessibilityLabel={hidden ? 'Afficher le mot de passe' : 'Masquer le mot de passe'}
          >
            <Icon name={hidden ? 'eye-outline' : 'eye-off-outline'} size={20} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>
      {error ? <Text variant="error">{error}</Text> : null}
    </View>
  )
}

export default Input
