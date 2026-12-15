import { StyleSheet, Text, View } from 'react-native';

import { couleurs, tailles } from '../theme';

type Props = {
  texte: string;
};

// Le petit cadre affiché sur les écrans pas encore faits.
// À supprimer quand tout sera fini. Donc un jour. Sûrement. Peut-être.
export function PancarteTravaux({ texte }: Props) {
  return (
    <View style={styles.cadre}>
      <Text style={styles.texte}>{texte}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  cadre: {
    backgroundColor: couleurs.fondCarte,
    borderColor: couleurs.bordure,
    borderWidth: tailles.bordure,
    borderRadius: tailles.arrondi,
    padding: tailles.marge,
  },
  texte: {
    color: couleurs.texteDiscret,
    fontSize: 16,
  },
});
