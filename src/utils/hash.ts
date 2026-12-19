import { CryptoDigestAlgorithm, digestStringAsync, getRandomBytes } from 'expo-crypto'

// Pourquoi hasher alors qu'il n'y a pas de serveur ?
// Les données MMKV sont lisibles par quiconque accède au stockage de l'app
// (sauvegarde, téléphone rooté, débogage). Un mot de passe en clair serait
// exposé, et les gens réutilisent souvent le même mot de passe ailleurs.
//
// Le "sel" (valeur aléatoire propre à chaque compte) empêche deux mots de
// passe identiques d'avoir le même hash, et rend les tables précalculées inutiles.
//
// Limite : SHA-256 est rapide, donc attaquable par force brute. En production,
// on utiliserait un algorithme lent (bcrypt, scrypt, Argon2) côté serveur.

export function generateSalt(): string {
  return Array.from(getRandomBytes(16), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

export function hashPassword(password: string, salt: string): Promise<string> {
  return digestStringAsync(CryptoDigestAlgorithm.SHA256, `${salt}:${password}`)
}
