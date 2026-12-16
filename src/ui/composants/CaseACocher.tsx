import { Pressable, StyleSheet, Text, View } from 'react-native';

import { couleurs, tailles, textes } from '../theme';
import { Icone } from './Icone';

type Props = {
  texte: string;
  cochee: boolean;
  onPress: () => void;
};

export function CaseACocher({ texte, cochee, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: cochee }}
      onPress={onPress}
      style={styles.ligne}
    >
      <View style={[styles.carre, cochee && styles.carreCoche]}>
        {cochee && <Icone nom="check-bold" taille={18} couleur={couleurs.fond} />}
      </View>
      <Text style={[textes.courant, styles.texte]}>{texte}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  ligne: {
    minHeight: tailles.doigtsMoites,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  carre: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: couleurs.fondBouton,
    borderRadius: tailles.arrondi,
  },
  carreCoche: {
    backgroundColor: couleurs.jauneQuiPique,
  },
  texte: {
    flex: 1,
  },
});
