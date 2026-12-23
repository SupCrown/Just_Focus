import { Pressable, StyleSheet, View } from 'react-native';

import { couleurs, tailles } from '../theme';
import { Icone } from './Icone';

type Props = {
  nom: string;
  icone: 'chevron-left' | 'chevron-right';
  // Garde la place, mais sans bouton (on ne va pas plus loin qu'aujourd'hui)
  cachee?: boolean;
  onPress: () => void;
};

// Avant, après. Deux flèches et un fichier. C'est comme ça qu'on finit avec 60 fichiers.
export function Fleche({ nom, icone, cachee = false, onPress }: Props) {
  if (cachee) return <View style={styles.place} />;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={nom}
      style={({ pressed }) => [styles.place, styles.bouton, pressed && styles.appuye]}
      onPress={onPress}
    >
      <Icone nom={icone} taille={26} couleur={couleurs.jauneQuiPique} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  place: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bouton: {
    backgroundColor: couleurs.fondBouton,
    borderRadius: tailles.arrondi,
  },
  appuye: {
    opacity: 0.6,
  },
});
