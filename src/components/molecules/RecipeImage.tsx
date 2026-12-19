import { Image, View, type StyleProp, type ViewStyle } from 'react-native'
import Icon from '@/components/atoms/Icon'
import { useTheme } from '@/theme/ThemeContext'
import { getRecipeImageSource } from '@/utils/recipeImage'

type RecipeImageProps = {
  image: string
  style?: StyleProp<ViewStyle>
}

// Image de recette avec un visuel de remplacement si aucune photo n'existe.
function RecipeImage({ image, style }: RecipeImageProps) {
  const { colors } = useTheme()
  const source = getRecipeImageSource(image)
  return (
    <View style={[{ overflow: 'hidden', backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' }, style]}>
      {source ? (
        <Image source={source} resizeMode="cover" style={{ width: '100%', height: '100%' }} />
      ) : (
        <Icon name="restaurant-outline" size={32} color={colors.textMuted} />
      )}
    </View>
  )
}

export default RecipeImage
