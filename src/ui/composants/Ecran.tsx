import { ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { couleurs, polices, tailles } from '../theme';

type Props = {
  titre: string;
  sousTitre?: string;
  children: ReactNode;
  // Un truc qui reste collé en bas, même quand on fait défiler (le minuteur)
  bas?: ReactNode;
};

// La base de tous les écrans : fond noir, gros titre, et le contenu en dessous.
// Comme ça je ne recopie pas 5 fois la même chose (je l'ai fait, puis j'ai pleuré).
export function Ecran({ titre, sousTitre, children, bas }: Props) {
  // La place prise par la caméra en haut du téléphone
  const encoche = useSafeAreaInsets().top;

  return (
    // "padding" pousse le contenu vers le haut pour que le clavier ne cache pas les champs
    <KeyboardAvoidingView style={styles.fond} behavior="padding">
      <ScrollView
        contentContainerStyle={[styles.contenu, { paddingTop: encoche + tailles.marge }]}
        // Sans ça, le premier appui ferme juste le clavier et il faut appuyer deux fois.
        // J'ai cru que mon téléphone était cassé.
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.titre}>{titre}</Text>
        {sousTitre && <Text style={styles.sousTitre}>{sousTitre}</Text>}
        {children}
      </ScrollView>
      {bas}
    </KeyboardAvoidingView>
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
  sousTitre: {
    color: couleurs.texteDiscret,
    fontSize: 16,
    marginTop: -tailles.marge,
    marginBottom: tailles.marge,
  },
});
