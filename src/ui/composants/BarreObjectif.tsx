import { StyleSheet, Text, View } from 'react-native';

import { ecrireNombre } from '../../domain/textes';
import { couleurs, polices, tailles } from '../theme';

type Props = {
  nom: string;
  valeur: number;
  objectif: number;
  unite: string;
  petite?: boolean;
};

// "1 480 / 2 350 kcal" avec la barre en dessous
export function BarreObjectif({ nom, valeur, objectif, unite, petite = false }: Props) {
  // Bloqué à 100 %, sinon les soirs de raclette la barre sort du téléphone
  const pourcentage = Math.min(100, (valeur / objectif) * 100);

  return (
    <View style={styles.bloc}>
      <View style={styles.ligne}>
        <Text style={styles.nom}>{nom}</Text>
        <Text style={[styles.chiffres, petite && styles.petitsChiffres]}>
          {ecrireNombre(valeur)} / {ecrireNombre(objectif)} {unite}
        </Text>
      </View>
      <View style={[styles.rail, petite && styles.petitRail]}>
        <View style={[styles.rempli, { width: `${pourcentage}%` }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bloc: {
    marginTop: 12,
  },
  ligne: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 6,
  },
  nom: {
    color: couleurs.texteDiscret,
    fontSize: 15,
  },
  chiffres: {
    color: couleurs.texte,
    fontFamily: polices.titre,
    fontSize: 26,
  },
  petitsChiffres: {
    fontSize: 18,
  },
  rail: {
    height: 20,
    backgroundColor: couleurs.fond,
    borderColor: couleurs.bordure,
    borderWidth: tailles.bordure,
    borderRadius: tailles.arrondi,
  },
  petitRail: {
    height: 10,
  },
  rempli: {
    height: '100%',
    backgroundColor: couleurs.jauneQuiPique,
  },
});
