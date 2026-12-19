import { Pressable, View } from 'react-native'
import Badge from '@/components/atoms/Badge'
import Icon from '@/components/atoms/Icon'
import Text from '@/components/atoms/Text'
import { useTheme } from '@/theme/ThemeContext'
import { radius, spacing } from '@/theme/colors'
import { CATEGORY_LABELS, DIFFICULTY_LABELS, type Recipe } from '@/types/Recipe'
import RecipeImage from './RecipeImage'

type RecipeCardProps = {
  recipe: Recipe
  onPress: () => void
  layout?: 'row' | 'large'
}

function RecipeCard({ recipe, onPress, layout = 'row' }: RecipeCardProps) {
  const { colors } = useTheme()
  const large = layout === 'large'

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={recipe.title}
      style={({ pressed }) => ({
        flexDirection: large ? 'column' : 'row',
        backgroundColor: colors.surface,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: colors.border,
        overflow: 'hidden',
        opacity: pressed ? 0.85 : 1,
      })}
    >
      <RecipeImage
        image={recipe.image}
        style={large ? { width: '100%', height: 180 } : { width: 96, height: 96, margin: spacing.sm, borderRadius: radius.md }}
      />
      <View style={{ flex: large ? 0 : 1, padding: spacing.md, paddingLeft: large ? spacing.md : spacing.xs, gap: spacing.xs + 2, justifyContent: 'center' }}>
        <Text variant="subtitle" numberOfLines={1}>
          {recipe.title}
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
          <Badge label={CATEGORY_LABELS[recipe.category]} tone="primary" />
          <Badge label={DIFFICULTY_LABELS[recipe.difficulty]} tone="accent" />
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Icon name="time-outline" size={14} color={colors.textMuted} />
            <Text variant="caption" muted>{`${recipe.durationMin} min`}</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Icon name="people-outline" size={14} color={colors.textMuted} />
            <Text variant="caption" muted>{`${recipe.servings} pers.`}</Text>
          </View>
        </View>
      </View>
    </Pressable>
  )
}

export default RecipeCard
