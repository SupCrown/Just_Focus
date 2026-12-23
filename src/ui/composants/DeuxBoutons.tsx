import { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

// Deux boutons côte à côte. Oui, j'ai fait un fichier pour ça. Je l'avais recopié 4 fois.
export function DeuxBoutons({ gauche, droite }: { gauche: ReactNode; droite: ReactNode }) {
  return (
    <View style={styles.ligne}>
      <View style={styles.moitie}>{gauche}</View>
      <View style={styles.moitie}>{droite}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  ligne: {
    flexDirection: 'row',
    gap: 8,
  },
  moitie: {
    flex: 1,
  },
});
