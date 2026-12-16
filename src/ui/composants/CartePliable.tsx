import { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { couleurs, tailles, textes } from '../theme';
import { Icone, NomIcone } from './Icone';

type Props = {
  titre: string;
  icone: NomIcone;
  // Ce qu'on lit quand la carte est fermée
  resume: string;
  ouverte: boolean;
  onBasculer: () => void;
  children: ReactNode;
};

// Une carte qui se plie. Si seulement ça marchait aussi avec le linge.
export function CartePliable({ titre, icone, resume, ouverte, onBasculer, children }: Props) {
  return (
    <View style={styles.carte}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={titre}
        accessibilityState={{ expanded: ouverte }}
        style={styles.entete}
        onPress={onBasculer}
      >
        <Icone nom={icone} couleur={couleurs.jauneQuiPique} />
        <View style={styles.noms}>
          <Text style={textes.titre}>{titre}</Text>
          {!ouverte && <Text style={textes.discret}>{resume}</Text>}
        </View>
        <Icone nom={ouverte ? 'chevron-up' : 'chevron-down'} couleur={couleurs.texteDiscret} />
      </Pressable>
      {ouverte && <View style={styles.contenu}>{children}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  carte: {
    backgroundColor: couleurs.fondCarte,
    borderRadius: tailles.arrondi,
    marginBottom: 12,
  },
  entete: {
    minHeight: 68,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: tailles.marge,
    paddingVertical: 12,
  },
  noms: {
    flex: 1,
  },
  contenu: {
    paddingHorizontal: tailles.marge,
    paddingBottom: tailles.marge,
  },
});
