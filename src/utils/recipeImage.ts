import type { ImageSourcePropType } from 'react-native'
import { recipeImages } from '@/repositories/recipeImages'
import { getPhotoUri } from './photoStorage'

// Une recette du catalogue pointe vers une image embarquée ; une recette
// personnelle pointe vers une photo du dossier documents.
export function getRecipeImageSource(image: string): ImageSourcePropType | null {
  if (!image) return null
  const bundled = recipeImages[image]
  if (bundled !== undefined) return bundled
  return { uri: getPhotoUri(image) }
}
