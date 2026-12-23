import { ReactNode, useRef } from 'react';
import {
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  ScrollViewInstance,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { couleurs, polices, tailles, textes } from '../theme';
import { Icone, NomIcone } from './Icone';

// Un petit bouton rond... carré, en haut à droite de l'écran
export type Raccourci = { nom: string; icone: NomIcone; onPress: () => void };

type Props = {
  titre: string;
  // Le petit texte jaune au-dessus du titre (souvent la date)
  surTitre?: string;
  raccourcis?: Raccourci[];
  children: ReactNode;
  // Un truc qui reste collé en bas, même quand on fait défiler (le minuteur)
  bas?: ReactNode;
  // Reste collé en bas quand le contenu grandit (pour une discussion)
  suivreLeBas?: boolean;
};

// La base de tous les écrans : fond noir, gros titre, et le contenu en dessous.
// Comme ça je ne recopie pas 5 fois la même chose (je l'ai fait, puis j'ai pleuré).
export function Ecran(props: Props) {
  const { titre, surTitre, raccourcis = [], children, bas, suivreLeBas = false } = props;
  const defilement = useRef<ScrollViewInstance>(null);

  // La place prise par la caméra en haut du téléphone
  const encoche = useSafeAreaInsets().top;

  return (
    // "padding" pousse le contenu vers le haut pour que le clavier ne cache pas les champs
    <KeyboardAvoidingView style={styles.fond} behavior="padding">
      <ScrollView
        ref={defilement}
        onContentSizeChange={() => {
          if (suivreLeBas) defilement.current?.scrollToEnd({ animated: false });
        }}
        contentContainerStyle={[styles.contenu, { paddingTop: encoche + 20 }]}
        // Sans ça, le premier appui ferme juste le clavier et il faut appuyer deux fois.
        // J'ai cru que mon téléphone était cassé.
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.entete}>
          <View style={styles.titres}>
            {surTitre && <Text style={styles.surTitre}>{surTitre}</Text>}
            <Text style={textes.affiche}>{titre}</Text>
          </View>
          {raccourcis.map(({ nom, icone, onPress }) => (
            <Pressable
              key={nom}
              accessibilityRole="button"
              accessibilityLabel={nom}
              style={({ pressed }) => [styles.raccourci, pressed && styles.appuye]}
              onPress={onPress}
            >
              <Icone nom={icone} taille={26} couleur={couleurs.jauneQuiPique} />
            </Pressable>
          ))}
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
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    marginBottom: 20,
  },
  titres: {
    flex: 1,
  },
  raccourci: {
    width: 50,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: couleurs.fondCarte,
    borderRadius: tailles.arrondi,
  },
  appuye: {
    opacity: 0.6,
  },
  surTitre: {
    color: couleurs.jauneQuiPique,
    fontFamily: polices.titre,
    fontSize: 16,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
});
