import { ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { couleurs, polices, tailles, textes } from '../theme';

type Props = {
  titre: string;
  // Le petit texte jaune au-dessus du titre (souvent la date)
  surTitre?: string;
  children: ReactNode;
  // Un truc qui reste collé en bas, même quand on fait défiler (le minuteur)
  bas?: ReactNode;
};

// La base de tous les écrans : fond noir, gros titre, et le contenu en dessous.
// Comme ça je ne recopie pas 5 fois la même chose (je l'ai fait, puis j'ai pleuré).
export function Ecran({ titre, surTitre, children, bas }: Props) {
  // La place prise par la caméra en haut du téléphone
  const encoche = useSafeAreaInsets().top;

  return (
    // "padding" pousse le contenu vers le haut pour que le clavier ne cache pas les champs
    <KeyboardAvoidingView style={styles.fond} behavior="padding">
      <ScrollView
        contentContainerStyle={[styles.contenu, { paddingTop: encoche + 20 }]}
        // Sans ça, le premier appui ferme juste le clavier et il faut appuyer deux fois.
        // J'ai cru que mon téléphone était cassé.
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.entete}>
          {surTitre && <Text style={styles.surTitre}>{surTitre}</Text>}
          <Text style={textes.affiche}>{titre}</Text>
        </View>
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
    paddingHorizontal: tailles.marge,
    paddingBottom: 32,
  },
  entete: {
    marginBottom: 20,
  },
  surTitre: {
    color: couleurs.jauneQuiPique,
    fontFamily: polices.titre,
    fontSize: 16,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
});
