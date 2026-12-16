import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { couleurs, tailles, textes } from '../theme';
import { Icone, NomIcone } from './Icone';

type Props = {
  titre?: string;
  icone?: NomIcone;
  // Petit texte à droite du titre
  aDroite?: string;
  // Une bande jaune sur le côté, pour dire "regarde ici"
  enAvant?: boolean;
  children?: ReactNode;
};

// Un bloc gris avec un titre. 80 % de cette app, c'est des blocs gris avec un titre.
export function Carte({ titre, icone, aDroite, enAvant = false, children }: Props) {
  return (
    <View style={[styles.carte, enAvant && styles.enAvant]}>
      {titre && (
        <View style={styles.entete}>
          {icone && <Icone nom={icone} couleur={couleurs.jauneQuiPique} />}
          <Text style={[textes.titre, styles.titre]}>{titre}</Text>
          {aDroite && <Text style={textes.discret}>{aDroite}</Text>}
        </View>
      )}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  carte: {
    backgroundColor: couleurs.fondCarte,
    borderRadius: tailles.arrondi,
    padding: tailles.marge,
    marginBottom: 12,
  },
  enAvant: {
    borderLeftColor: couleurs.jauneQuiPique,
    borderLeftWidth: 4,
    paddingLeft: tailles.marge - 4,
  },
  entete: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 6,
  },
  titre: {
    flex: 1,
  },
});
