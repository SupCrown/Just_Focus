import { Pressable, StyleSheet, Text, View } from 'react-native';

import { couleurs, tailles } from '../theme';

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
    gap: 8,
    marginTop: 8,
  },
  option: {
    minHeight: 44,
    minWidth: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderColor: couleurs.bordure,
    borderWidth: tailles.bordure,
    borderRadius: tailles.arrondi,
  },
  optionChoisie: {
    backgroundColor: couleurs.jauneQuiPique,
    borderColor: couleurs.jauneQuiPique,
  },
  texte: {
    color: couleurs.texte,
    fontSize: 15,
  },
  texteChoisi: {
    color: couleurs.fond,
  },
});
