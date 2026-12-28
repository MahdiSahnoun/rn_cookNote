# CookNote

Application mobile de recettes pour étudiants à petit budget : catalogue de recettes, recherche, favoris, recettes personnelles, liste de courses, carnet de cuisine avec photos et scan de QR codes.

Projet du module **Cross Platform React Native**. L'application est **100 % locale** : pas de backend, pas d'appel réseau.

## Type de projet et choix techniques

| Élément | Choix |
|---|---|
| Type de projet | **Expo** (SDK 58) avec **development build** (`expo-dev-client`), car VisionCamera et MMKV contiennent du code natif : l'app ne tourne pas dans Expo Go |
| Navigation | **Expo Router** (routes fichiers dans `src/app/`), Stack + Tabs + modale, routes typées (`experiments.typedRoutes`) |
| Langage | TypeScript strict + `noUncheckedIndexedAccess`, aucun `any` |
| État | Zustand (5 stores) + middleware `persist` |
| Stockage | react-native-mmkv (adaptateur `createJSONStorage` dans `src/store/storage.ts`) |
| Thème | Context API (`src/theme/ThemeContext.tsx`), persisté dans MMKV |
| Caméra / QR | react-native-vision-camera 5 + react-native-vision-camera-barcode-scanner (scan QR sur Android) |
| Galerie | expo-image-picker |
| Photos persistées | expo-file-system (copie dans le dossier documents de l'app) |
| Hash du mot de passe | expo-crypto (SHA-256 salé) |
| Splash / icône | expo-splash-screen, icône adaptative Android |

**Pourquoi Expo Router ?** Il était déjà en place dans le projet de départ. Chaque fichier de `src/app/` est une route : la structure de navigation se lit dans l'arborescence. `Stack.Protected` gère le flux public / privé, et les typed routes signalent à la compilation tout lien vers un écran qui n'existe pas.

## Installation

Prérequis : Node 22.13+, Android Studio (SDK + émulateur) ou un téléphone Android en mode développeur, JDK 17.

```bash
npm install
npx expo run:android      # compile l'app native (development build) et l'installe
```

Ensuite, pour relancer seulement le serveur JS :

```bash
npm start
```

## Scripts

| Commande | Rôle |
|---|---|
| `npm run android` | Build natif + lancement Android |
| `npm start` | Serveur Metro |
| `npm run typecheck` | Vérification TypeScript (app + tests) |
| `npm run lint` | ESLint |
| `npm test` | Tests unitaires (scaleQuantity, validateurs, garde `isRecipe`, QR, dates, recherche, fusion, export / import) |

## Générer l'APK

```bash
npx expo prebuild --platform android
cd android && ./gradlew assembleRelease
# APK : android/app/build/outputs/apk/release/app-release.apk
```

(ou `npx eas-cli build -p android --profile preview` avec un compte Expo)

## Architecture

```text
assets/
  data/recipes.json        Catalogue (20 recettes, 5 catégories)
  images/recipes/          Images locales des recettes
src/
  app/                     Routes Expo Router (fichiers minces qui affichent les écrans)
    (auth)/                Flux public : login, register
    (tabs)/                Flux privé : discover, recipes, shopping, journal (un Stack par onglet)
    profile.tsx            Profil (ouvert depuis le header)
    scan.tsx               Scanner QR (modale)
  screens/                 Écrans (interface + interactions)
  components/              Atomic Design
    atoms/                 Text, Button, Input, Badge, Chip, Icon, IconButton
    molecules/             SearchBar, RecipeCard, RatingStars, ServingsSelector, StateView, ...
    organisms/             Header, RecipeList, CameraModal, IngredientsEditor, StepsEditor, ...
    templates/             AppLayout (zone sûre, barre d'état, header, clavier, défilement)
  navigation/types.ts      Paramètres typés des routes
  repositories/            recipeRepository : seul accès au JSON (Promises + délai simulé)
  store/                   storage.ts (MMKV) + 5 stores Zustand
  hooks/                   useDebounce, useAsync, useStoresHydrated, useCameraAccess, ...
  theme/                   colors.ts, ThemeContext.tsx
  types/                   Recipe, User, ShoppingItem, JournalEntry, Status
  utils/                   scaleQuantity, validators, guards, photoStorage, hash, qr, dates, search
tests/                     Tests unitaires
docs/qr-codes-test.pdf     QR codes de test (20 recettes + 1 id inconnu + 1 QR non CookNote)
```

Flux des données : **Écran → Store Zustand → Repository (catalogue) ou middleware persist (MMKV)**. Les écrans n'importent jamais le JSON ni MMKV.

## Stores Zustand

| Store | Contenu | Persisté |
|---|---|---|
| `useAuthStore` | comptes (hash + sel), session, inscription / connexion (actions async + `status`) | comptes, session |
| `useRecipesStore` | catalogue (async + `status` + retry), recette du jour, recettes perso (CRUD), réglage « Simuler des erreurs » | recettes perso, réglage |
| `useFavoritesStore` | ids des recettes favorites | oui |
| `useShoppingStore` | articles de courses, cocher, supprimer les cochés, vider | oui |
| `useJournalStore` | entrées du carnet (photo, date, note, commentaire) | oui |

Valeurs dérivées : `usePurchasedCount()` (articles achetés / total, avec `useShallow`) et `useAverageRating()` (note moyenne du carnet).

**Séparation des utilisateurs :** les stores privés rangent leurs données dans un dictionnaire `{ [userId]: données }`. Les sélecteurs ne lisent que la case de l'utilisateur connecté.

**Réhydratation :** `useStoresHydrated()` attend `persist.hasHydrated()` / `onFinishHydration()` des 5 stores avant de cacher le splash.

## Fonctionnalités

- Inscription / connexion locales, validation champ par champ, mot de passe hashé, session persistée
- Découvrir : recette du jour (`getRandom`), grille des catégories (FlatList 2 colonnes), recherche avec debounce 400 ms (titre + ingrédients, sans accents), filtres difficulté / durée max
- États chargement / vide / erreur + « Réessayer » ; mode « Simuler des erreurs » dans le Profil (1 requête sur 3 échoue)
- Détail recette : sélecteur 1 à 8 personnes avec quantités recalculées, favori, ajout à la liste de courses
- Mes recettes : segments Favoris / Créées par moi, formulaire de création / modification (listes dynamiques, photo caméra ou galerie, validation), suppression avec confirmation
- Courses : SectionList par recette, cocher, retirer les cochés, tout vider, compteur
- Carnet : entrées avec photo, date, note 1 à 5, commentaire ; recette choisie dans une liste ou par scan QR
- QR : `cooknote://recipe/{id}`, message clair si l'id est inconnu ou si le QR n'est pas un QR CookNote
- Permission caméra refusée : message + bouton vers les réglages
- Profil : thème clair / sombre, statistiques, simulation d'erreurs, déconnexion, suppression du compte et de ses données (bonus)

### Bonus réalisés

- **Partage par QR code** (bouton QR dans le détail d'une recette) : une recette du catalogue est partagée par son identifiant ; une recette personnelle est contenue entièrement dans le QR code, car son identifiant n'existe pas sur l'autre téléphone. Le scanner propose de l'ajouter. Limites : sans la photo, et 1500 caractères au maximum
- **Fusion des ingrédients identiques** : vue « Fusionnée » de l'onglet Courses (même nom et même unité)
- **Export / import JSON** : Mes recettes → Créées par moi. Le fichier importé est validé par garde de type, les doublons sont ignorés, les photos ne sont pas incluses
- **Tests unitaires** : `npm test`

## Captures d'écran

_À ajouter._

## Répartition des tâches

Projet réalisé seul.
# rn_cookNote
