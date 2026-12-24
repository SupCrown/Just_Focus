import { StyleSheet, Text, View } from 'react-native';

import { ajouterJours, ecrireDateCourte } from '../../domain/dates';
import { Une } from '../../domain/journal';

const PAPIER = '#EFEBDD';
const ENCRE = '#161616';

type Props = {
  lundi: string;
  une: Une;
};

// La première page du journal de la semaine. Tirage : un exemplaire.
export function LaUne({ lundi, une }: Props) {
  return (
    <View style={styles.page}>
      <Text style={styles.nom}>La Gazette de la Fonte</Text>
      <View style={styles.bandeau}>
        <Text style={styles.petit}>N° {une.numero}</Text>
        <Text style={styles.petit}>
          Semaine du {ecrireDateCourte(lundi)} au {ecrireDateCourte(ajouterJours(lundi, 6))}
        </Text>
        <Text style={styles.petit}>0 €</Text>
      </View>

      <Text style={styles.titre}>{une.titre}</Text>
      <Text style={styles.chapo}>{une.chapo}</Text>

      {une.breves.length > 0 && (
        <View style={styles.breves}>
          {une.breves.map(({ rubrique, texte }) => (
            <View key={rubrique} style={styles.breve}>
              <Text style={styles.rubrique}>{rubrique}</Text>
              <Text style={styles.texte}>{texte}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    padding: 16,
    marginBottom: 12,
    backgroundColor: PAPIER,
  },
  nom: {
    color: ENCRE,
    // La police à empattements d'Android. Ça fait journal, et ça ne pèse rien dans l'app.
    fontFamily: 'serif',
    fontSize: 27,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  bandeau: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingVertical: 4,
    borderColor: ENCRE,
    borderTopWidth: 2,
    borderBottomWidth: 1,
  },
  petit: {
    color: ENCRE,
    fontFamily: 'serif',
    fontSize: 12,
  },
  titre: {
    color: ENCRE,
    fontFamily: 'serif',
    fontSize: 36,
    lineHeight: 41,
    fontWeight: 'bold',
    marginTop: 14,
  },
  chapo: {
    color: ENCRE,
    fontFamily: 'serif',
    fontSize: 16,
    lineHeight: 23,
    fontStyle: 'italic',
    marginTop: 8,
  },
  breves: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 14,
    paddingTop: 2,
    borderTopColor: ENCRE,
    borderTopWidth: 1,
  },
  breve: {
    width: '47%',
    marginTop: 10,
  },
  rubrique: {
    color: ENCRE,
    fontFamily: 'serif',
    fontSize: 13,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  texte: {
    color: ENCRE,
    fontFamily: 'serif',
    fontSize: 14,
    lineHeight: 20,
  },
});
