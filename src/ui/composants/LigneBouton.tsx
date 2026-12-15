import { Pressable, StyleSheet, Text } from 'react-native';

import { couleurs, tailles } from '../theme';

type Props = {
  nom: string;
  detail: string;
  onPress: () => void;
};

// Une ligne de liste qu'on peut toucher : le nom à gauche, le détail à droite
export function LigneBouton({ nom, detail, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      style={({ pressed }) => [styles.ligne, pressed && styles.appuyee]}
      onPress={onPress}
    >
      <Text style={styles.nom}>{nom}</Text>
      <Text style={styles.detail}>{detail}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  ligne: {
    minHeight: tailles.doigtsMoites,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: tailles.marge,
    borderBottomColor: couleurs.bordure,
    borderBottomWidth: tailles.bordure,
  },
  appuyee: {
    backgroundColor: couleurs.bordure,
  },
  nom: {
    color: couleurs.texte,
    fontSize: 16,
    flex: 1,
  },
  detail: {
    color: couleurs.texteDiscret,
    fontSize: 15,
  },
});
