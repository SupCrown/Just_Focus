import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { couleurs, polices, tailles } from '../theme';

type Props = {
  titre?: string;
  enAvant?: boolean;
  children?: ReactNode;
};

// Un cadre gris avec un titre. 80 % de cette app, c'est des cadres gris avec un titre.
export function Carte({ titre, enAvant = false, children }: Props) {
  return (
    <View style={[styles.carte, enAvant && styles.carteEnAvant]}>
      {titre && <Text style={[styles.titre, enAvant && styles.titreEnAvant]}>{titre}</Text>}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  carte: {
    backgroundColor: couleurs.fondCarte,
    borderColor: couleurs.bordure,
    borderWidth: tailles.bordure,
    borderRadius: tailles.arrondi,
    padding: tailles.marge,
    marginBottom: tailles.marge,
  },
  carteEnAvant: {
    borderColor: couleurs.jauneQuiPique,
  },
  titre: {
    color: couleurs.texte,
    fontFamily: polices.titre,
    fontSize: 22,
    textTransform: 'uppercase',
  },
  titreEnAvant: {
    color: couleurs.jauneQuiPique,
  },
});
