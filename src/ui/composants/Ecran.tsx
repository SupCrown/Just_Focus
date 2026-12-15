import { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { couleurs, polices, tailles } from '../theme';

type Props = {
  titre: string;
  children: ReactNode;
};

// La base de tous les écrans : fond noir, gros titre, et le contenu en dessous.
// Comme ça je ne recopie pas 5 fois la même chose (je l'ai fait, puis j'ai pleuré).
export function Ecran({ titre, children }: Props) {
  // La place prise par la caméra en haut du téléphone
  const encoche = useSafeAreaInsets().top;

  return (
    <ScrollView
      style={styles.fond}
      contentContainerStyle={[styles.contenu, { paddingTop: encoche + tailles.marge }]}
    >
      <Text style={styles.titre}>{titre}</Text>
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fond: {
    flex: 1,
    backgroundColor: couleurs.fond,
  },
  contenu: {
    padding: tailles.marge,
  },
  titre: {
    color: couleurs.texte,
    fontFamily: polices.titre,
    fontSize: 36,
    textTransform: 'uppercase',
    marginBottom: tailles.marge,
  },
});
