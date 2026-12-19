import { Pressable, TextInput, View } from 'react-native'
import Icon from '@/components/atoms/Icon'
import { useTheme } from '@/theme/ThemeContext'
import { radius, spacing } from '@/theme/colors'

type SearchBarProps = {
  value: string
  onChangeText: (text: string) => void
  placeholder?: string
}

function SearchBar({ value, onChangeText, placeholder = 'Rechercher une recette, un ingrédient…' }: SearchBarProps) {
  const { colors } = useTheme()
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
        backgroundColor: colors.surface,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: colors.border,
        paddingHorizontal: spacing.md,
        height: 48,
      }}
    >
      <Icon name="search" size={18} color={colors.textMuted} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        returnKeyType="search"
        autoCorrect={false}
        style={{ flex: 1, fontSize: 15, color: colors.text }}
      />
      {value ? (
        <Pressable onPress={() => onChangeText('')} hitSlop={8} accessibilityLabel="Effacer la recherche">
          <Icon name="close-circle" size={18} color={colors.textMuted} />
        </Pressable>
      ) : null}
    </View>
  )
}

export default SearchBar
