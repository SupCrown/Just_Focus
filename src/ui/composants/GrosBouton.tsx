import { Pressable, StyleSheet, Text } from 'react-native';

import { couleurs, polices, tailles } from '../theme';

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
  // "discret" = juste une bordure, pour les actions moins importantes
  discret?: boolean;
};

export function GrosBouton({ texte, onPress, discret = false }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => siPasDeTremblote(onPress)}
      style={({ pressed }) => [
        styles.bouton,
        discret ? styles.discret : styles.plein,
        pressed && styles.appuye,
      ]}
    >
      <Text style={[styles.texte, discret && styles.texteDiscret]}>{texte}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bouton: {
    minHeight: tailles.doigtsMoites,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: tailles.marge,
    borderRadius: tailles.arrondi,
    borderWidth: tailles.bordure,
    marginTop: 12,
  },
  plein: {
    backgroundColor: couleurs.jauneQuiPique,
    borderColor: couleurs.jauneQuiPique,
  },
  discret: {
    borderColor: couleurs.bordure,
  },
  appuye: {
    opacity: 0.6,
  },
  texte: {
    color: couleurs.fond,
    fontFamily: polices.titre,
    fontSize: 20,
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  texteDiscret: {
    color: couleurs.texte,
  },
});
