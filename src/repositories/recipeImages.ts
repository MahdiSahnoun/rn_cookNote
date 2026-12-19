// Association nom de fichier -> image embarquée.
// require() doit recevoir un chemin écrit en dur : Metro (le bundler) doit
// connaître toutes les images au moment de la compilation.

export const recipeImages: Record<string, number> = {
  'salade-lentilles.jpg': require('../../assets/images/recipes/salade-lentilles.jpg'),
  'veloute-potiron.jpg': require('../../assets/images/recipes/veloute-potiron.jpg'),
  'oeufs-mimosa.jpg': require('../../assets/images/recipes/oeufs-mimosa.jpg'),
  'bruschetta.jpg': require('../../assets/images/recipes/bruschetta.jpg'),
  'pates-thon.jpg': require('../../assets/images/recipes/pates-thon.jpg'),
  'curry-pois-chiches.jpg': require('../../assets/images/recipes/curry-pois-chiches.jpg'),
  'riz-cantonais.jpg': require('../../assets/images/recipes/riz-cantonais.jpg'),
  'lasagnes.jpg': require('../../assets/images/recipes/lasagnes.jpg'),
  'crepes.jpg': require('../../assets/images/recipes/crepes.jpg'),
  'mousse-chocolat.jpg': require('../../assets/images/recipes/mousse-chocolat.jpg'),
  'gateau-yaourt.jpg': require('../../assets/images/recipes/gateau-yaourt.jpg'),
  'tarte-pommes.jpg': require('../../assets/images/recipes/tarte-pommes.jpg'),
  'smoothie-banane.jpg': require('../../assets/images/recipes/smoothie-banane.jpg'),
  'citronnade.jpg': require('../../assets/images/recipes/citronnade.jpg'),
  'chocolat-chaud.jpg': require('../../assets/images/recipes/chocolat-chaud.jpg'),
  'the-glace-peche.jpg': require('../../assets/images/recipes/the-glace-peche.jpg'),
  'croque-monsieur.jpg': require('../../assets/images/recipes/croque-monsieur.jpg'),
  'houmous.jpg': require('../../assets/images/recipes/houmous.jpg'),
  'cookies.jpg': require('../../assets/images/recipes/cookies.jpg'),
  'quesadillas.jpg': require('../../assets/images/recipes/quesadillas.jpg'),
}
