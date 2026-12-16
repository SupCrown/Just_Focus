import { Pressable, StyleSheet, Text } from 'react-native';

import { couleurs, polices, tailles } from '../theme';
import { Icone, NomIcone } from './Icone';

// Anti-tremblote : deux appuis en moins d'une demi-seconde comptent pour un seul.
// La variable est partagée par tous les boutons exprès, parce que "Valider la série 1"
// devient "Valider la série 2" au même endroit, pile sous mon pouce.
const DEMI_SECONDE = 500;
let dernierAppui = 0;

function siPasDeTremblote(action: () => void) {
  const maintenant = Date.now();
  if (maintenant - dernierAppui < DEMI_SECONDE) return;
  dernierAppui = maintenant;
  action();
}

type Props = {
  texte: string;
  onPress: () => void;
  icone?: NomIcone;
  // jaune = l'action principale (une seule par écran, sinon plus rien n'est principal)
  // gris = une autre action. texte = juste du texte, pour annuler ou revenir.
  style?: 'jaune' | 'gris' | 'texte' | 'noir';
};

export function GrosBouton({ texte, onPress, icone, style = 'jaune' }: Props) {
  const couleur = COULEURS_DU_TEXTE[style];

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => siPasDeTremblote(onPress)}
      style={({ pressed }) => [styles.bouton, styles[style], pressed && styles.appuye]}
    >
      {icone && <Icone nom={icone} couleur={couleur} />}
      <Text style={[styles.mot, style === 'texte' && styles.petitMot, { color: couleur }]}>
        {texte}
      </Text>
    </Pressable>
  );
}

const COULEURS_DU_TEXTE = {
  jaune: couleurs.fond,
  gris: couleurs.texte,
  texte: couleurs.texteDiscret,
  noir: couleurs.jauneQuiPique,
};

const styles = StyleSheet.create({
  bouton: {
    minHeight: tailles.doigtsMoites,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: tailles.marge,
    borderRadius: tailles.arrondi,
    marginTop: 12,
  },
  jaune: {
    backgroundColor: couleurs.jauneQuiPique,
  },
  gris: {
    backgroundColor: couleurs.fondBouton,
  },
  texte: {
    backgroundColor: 'transparent',
  },
  noir: {
    backgroundColor: couleurs.fond,
  },
  appuye: {
    opacity: 0.6,
  },
  mot: {
    fontFamily: polices.titre,
    fontSize: 21,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  petitMot: {
    fontSize: 17,
  },
});
