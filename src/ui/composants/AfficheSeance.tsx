import { StyleSheet, Text, View } from 'react-native';

import { couleurs, polices, tailles } from '../theme';
import { GrosBouton } from './GrosBouton';
import { NomIcone } from './Icone';

type Props = {
  etiquette: string;
  nom: string;
  details: string;
  bouton: string;
  icone: NomIcone;
  onPress: () => void;
};

// L'affiche jaune en haut de l'écran. Impossible de dire "j'avais pas vu qu'il y avait séance".
export function AfficheSeance({ etiquette, nom, details, bouton, icone, onPress }: Props) {
  return (
    <View style={styles.affiche}>
      <Text style={styles.etiquette}>{etiquette}</Text>
      <Text style={styles.nom}>{nom}</Text>
      <Text style={styles.details}>{details}</Text>
      <GrosBouton texte={bouton} icone={icone} style="noir" onPress={onPress} />
    </View>
  );
}

const styles = StyleSheet.create({
  affiche: {
    backgroundColor: couleurs.jauneQuiPique,
    borderRadius: tailles.arrondi,
    padding: tailles.marge,
    marginBottom: 12,
  },
  etiquette: {
    color: couleurs.fond,
    fontFamily: polices.titre,
    fontSize: 15,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  nom: {
    color: couleurs.fond,
    fontFamily: polices.affiche,
    fontSize: 54,
    lineHeight: 56,
    textTransform: 'uppercase',
    paddingRight: 6,
    marginTop: 2,
  },
  details: {
    color: couleurs.fond,
    fontFamily: polices.gras,
    fontSize: 16,
    marginTop: 2,
  },
});
