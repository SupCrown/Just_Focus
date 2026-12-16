import { Pressable, StyleSheet, Text, View } from 'react-native';

import { couleurs, polices, tailles } from '../theme';

type Props<T> = {
  options: { valeur: T; nom: string }[];
  choisi: T | null;
  onChoisir: (valeur: T) => void;
};

// Plusieurs boutons, un seul choisi
export function Choix<T extends string | number>({ options, choisi, onChoisir }: Props<T>) {
  return (
    <View style={styles.ligne}>
      {options.map(({ valeur, nom }) => (
        <Pressable
          key={valeur}
          accessibilityRole="button"
          accessibilityState={{ selected: valeur === choisi }}
          style={[styles.option, valeur === choisi && styles.optionChoisie]}
          onPress={() => onChoisir(valeur)}
        >
          <Text style={[styles.texte, valeur === choisi && styles.texteChoisi]}>{nom}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  ligne: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
  },
  option: {
    // Les boutons se partagent la largeur, comme ça pas de trou bizarre à droite
    flexGrow: 1,
    minHeight: 46,
    minWidth: 46,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    backgroundColor: couleurs.fondBouton,
    borderRadius: tailles.arrondi,
  },
  optionChoisie: {
    backgroundColor: couleurs.jauneQuiPique,
  },
  texte: {
    color: couleurs.texte,
    fontFamily: polices.titre,
    fontSize: 17,
    letterSpacing: 0.3,
  },
  texteChoisi: {
    color: couleurs.fond,
  },
});
