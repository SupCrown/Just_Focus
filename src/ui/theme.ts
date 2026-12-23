import { StyleSheet } from 'react-native';

// Toutes les couleurs, les polices et les tailles de l'app sont ici.
// Si tu veux changer un truc visuel, commence par ce fichier.

export const couleurs = {
  // J'ai comparé beaucoup trop de noirs différents. Ils étaient tous noirs.
  fond: '#000000',
  fondCarte: '#151515',
  // Pour ce qui se touche : boutons discrets, champs, cases
  fondBouton: '#262626',
  bordure: '#333333',
  texte: '#FFFFFF',
  texteDiscret: '#9A9A9A',
  // La seule couleur vive de l'app. Elle réveille mieux que le café.
  jauneQuiPique: '#C8E600',
};

// Du jour vide au jour bien rempli, pour le calendrier. Le même jaune, de plus en plus réveillé.
export const chaleur = ['#262626', '#3E4700', '#6A7A00', '#9AB000', '#C8E600'];

// Les métaux des badges, du plus facile au plus "j'ai plus de vie sociale"
export const metaux = {
  bronze: '#C77B3F',
  argent: '#C9CED6',
  or: '#F2C230',
  platine: '#8FE8F5',
};

export const polices = {
  // Penchée et très grasse, pour avoir l'air d'aller vite même en restant assis
  affiche: 'BarlowCondensed_800ExtraBold_Italic',
  titre: 'BarlowCondensed_700Bold',
  texte: 'Barlow_500Medium',
  gras: 'Barlow_700Bold',
};

export const tailles = {
  marge: 16,
  arrondi: 4,
  // Hauteur minimum d'un bouton, testée mentalement après 4 séries de squat
  doigtsMoites: 56,
};

// Les styles de texte qui reviennent partout
export const textes = StyleSheet.create({
  courant: {
    color: couleurs.texte,
    fontFamily: polices.texte,
    fontSize: 16,
    lineHeight: 22,
  },
  discret: {
    color: couleurs.texteDiscret,
    fontFamily: polices.texte,
    fontSize: 15,
    lineHeight: 21,
  },
  // Les petits mots en majuscules au-dessus des chiffres
  etiquette: {
    color: couleurs.texteDiscret,
    fontFamily: polices.titre,
    fontSize: 14,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  titre: {
    color: couleurs.texte,
    fontFamily: polices.titre,
    fontSize: 22,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  affiche: {
    color: couleurs.texte,
    fontFamily: polices.affiche,
    fontSize: 46,
    lineHeight: 48,
    textTransform: 'uppercase',
    // Sans cette marge, Android coupe le bout de la dernière lettre penchée. Merci Android.
    paddingRight: 6,
  },
  alerte: {
    color: couleurs.jauneQuiPique,
    fontFamily: polices.gras,
    fontSize: 16,
    lineHeight: 22,
    marginTop: 12,
  },
});
