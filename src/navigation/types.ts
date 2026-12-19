// Paramètres typés de chaque écran (Expo Router).
// Les écrans les lisent avec useLocalSearchParams<...Params>().
// Les chemins eux-mêmes sont vérifiés par les "typed routes" d'Expo Router
// (option experiments.typedRoutes dans app.json) : un lien vers une route
// inexistante est une erreur TypeScript.

export type CategoryParams = { category: string }

export type RecipeDetailParams = { id: string }

export type RecipeFormParams = { id?: string }

export type JournalDetailParams = { entryId: string }

// scannedRecipeId / scannedRecipeTitle / scanId : renvoyés par l'écran de scan.
export type JournalFormParams = { entryId?: string; scannedRecipeId?: string; scannedRecipeTitle?: string; scanId?: string }

// mode "detail" : ouvrir la recette scannée ; mode "journal" : la choisir pour une entrée du carnet.
export type ScanMode = 'detail' | 'journal'
export type ScanParams = { mode?: ScanMode; entryId?: string }
