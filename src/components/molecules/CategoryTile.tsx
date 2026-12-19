import { Pressable, View } from 'react-native'
import Icon, { type IconName } from '@/components/atoms/Icon'
import Text from '@/components/atoms/Text'
import { useTheme } from '@/theme/ThemeContext'
import { radius, spacing } from '@/theme/colors'
import { CATEGORY_LABELS, type Category } from '@/types/Recipe'

const CATEGORY_ICONS: Record<Category, IconName> = {
  entree: 'leaf-outline',
  plat: 'restaurant-outline',
  dessert: 'ice-cream-outline',
  boisson: 'cafe-outline',
  snack: 'fast-food-outline',
}

type CategoryTileProps = {
  category: Category
  onPress: () => void
}

function CategoryTile({ category, onPress }: CategoryTileProps) {
  const { colors } = useTheme()
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => ({
        flex: 1,
        backgroundColor: colors.surface,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: colors.border,
        padding: spacing.lg,
        gap: spacing.sm,
        opacity: pressed ? 0.8 : 1,
      })}
    >
      <View style={{ width: 44, height: 44, borderRadius: radius.md, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={CATEGORY_ICONS[category]} size={22} color={colors.primary} />
      </View>
      <Text variant="subtitle">{CATEGORY_LABELS[category]}</Text>
    </Pressable>
  )
}

export default CategoryTile
