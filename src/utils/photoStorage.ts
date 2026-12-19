import { Directory, File, Paths } from 'expo-file-system'
import { randomUUID } from 'expo-crypto'

// Pourquoi copier les photos ?
// La caméra et la galerie renvoient un chemin TEMPORAIRE (cache) que le
// système peut effacer à tout moment. On copie donc le fichier dans le
// dossier "documents" de l'app, qui est conservé jusqu'à la désinstallation.
//
// On stocke seulement le NOM du fichier (pas le chemin complet) : sur iOS,
// le chemin absolu du conteneur de l'app peut changer après une mise à jour.
// L'URI complète est recalculée à l'affichage avec getPhotoUri().

const photosDirectory = new Directory(Paths.document, 'photos')

function ensurePhotosDirectory(): void {
  if (!photosDirectory.exists) photosDirectory.create({ intermediates: true })
}

function toUri(path: string): string {
  return path.startsWith('file://') || path.startsWith('content://') ? path : `file://${path}`
}

export async function savePhoto(sourcePathOrUri: string): Promise<string> {
  ensurePhotosDirectory()
  const fileName = `${randomUUID()}.jpg`
  const source = new File(toUri(sourcePathOrUri))
  const destination = new File(photosDirectory, fileName)
  await source.copy(destination)
  return fileName
}

export function getPhotoUri(fileName: string): string {
  return new File(photosDirectory, fileName).uri
}

export function deletePhoto(fileName: string | null | undefined): void {
  if (!fileName) return
  try {
    const file = new File(photosDirectory, fileName)
    if (file.exists) file.delete()
  } catch {
    // Une photo introuvable ne doit pas bloquer la suppression d'une recette.
  }
}
