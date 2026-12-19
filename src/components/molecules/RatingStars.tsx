import { Pressable, View } from 'react-native'
import Icon from '@/components/atoms/Icon'
import { useTheme } from '@/theme/ThemeContext'
import type { Rating } from '@/types/JournalEntry'

type RatingStarsProps = {
  value: number
  size?: number
  // Si onChange est fourni, les étoiles deviennent cliquables (formulaire).
  onChange?: (rating: Rating) => void
}

const STARS: readonly Rating[] = [1, 2, 3, 4, 5]

function RatingStars({ value, size = 18, onChange }: RatingStarsProps) {
  const { colors } = useTheme()
  return (
    <View style={{ flexDirection: 'row', gap: onChange ? 8 : 2 }}>
      {STARS.map((star) => {
        // Demi-étoile pour l'affichage de la moyenne (ex. 3,5).
        const name = value >= star ? 'star' : value >= star - 0.5 ? 'star-half' : 'star-outline'
        const icon = <Icon name={name} size={size} color={colors.star} />
        return onChange ? (
          <Pressable key={star} onPress={() => onChange(star)} hitSlop={6} accessibilityLabel={`${star} étoile(s)`}>
            {icon}
          </Pressable>
        ) : (
          <View key={star}>{icon}</View>
        )
      })}
    </View>
  )
}

export default RatingStars
