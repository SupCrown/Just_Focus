import { StyleSheet, Text, View } from 'react-native';

import { moyenneDe } from '../../domain/semaine';
import { ecrireQuantite } from '../../domain/textes';
import { chaleur, couleurs, polices, textes } from '../theme';

type Props = {
  nom: string;
  // Une case par jour, null = pas noté
  valeurs: (number | null)[];
  // La valeur la plus sombre et la plus vive
  min: number;
  max: number;
  unite: string;
};

// Une ligne de petites cases : plus c'est vif, mieux c'était. Un code-barres de mon humeur.
export function Frise({ nom, valeurs, min, max, unite }: Props) {
  const moyenne = moyenneDe(valeurs);

  return (
    <View style={styles.bloc}>
      <View style={styles.entete}>
        <Text style={textes.etiquette}>{nom}</Text>
        <Text style={styles.valeur}>
          {moyenne === null ? '-' : ecrireQuantite(moyenne)}
          <Text style={styles.unite}> {unite}</Text>
        </Text>
      </View>
      <View style={styles.cases}>
        {valeurs.map((valeur, i) => (
          <View key={i} style={[styles.case, valeur === null ? styles.vide : { backgroundColor: choisirCouleur(valeur, min, max) }]} />
        ))}
      </View>
    </View>
  );
}

function choisirCouleur(valeur: number, min: number, max: number): string {
  const part = Math.min(1, Math.max(0, (valeur - min) / (max - min)));
  // La couleur 0 est réservée aux jours vides
  return chaleur[1 + Math.round(part * 3)];
}

const styles = StyleSheet.create({
  bloc: {
    marginTop: 14,
  },
  entete: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 6,
  },
  valeur: {
    color: couleurs.texte,
    fontFamily: polices.titre,
    fontSize: 26,
  },
  unite: {
    color: couleurs.texteDiscret,
    fontSize: 16,
  },
  cases: {
    flexDirection: 'row',
    gap: 2,
  },
  case: {
    flex: 1,
    height: 34,
  },
  vide: {
    borderColor: couleurs.bordure,
    borderWidth: 1,
  },
});
