import { Pressable, StyleSheet, Text, View } from 'react-native';

import { couleurs, tailles } from '../theme';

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
        {cochee && <Text style={styles.coche}>✓</Text>}
      </View>
      <Text style={styles.texte}>{texte}</Text>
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
    borderColor: couleurs.texteDiscret,
    borderWidth: 2,
    borderRadius: tailles.arrondi,
  },
  carreCoche: {
    backgroundColor: couleurs.jauneQuiPique,
    borderColor: couleurs.jauneQuiPique,
  },
  coche: {
    color: couleurs.fond,
    fontSize: 18,
    lineHeight: 22,
    fontWeight: 'bold',
  },
  texte: {
    color: couleurs.texte,
    fontSize: 16,
    flex: 1,
  },
});
