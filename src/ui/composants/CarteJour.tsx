import { StyleSheet, Text, View } from 'react-native';

import { NOMS_DES_JOURS } from '../../domain/dates';
import { JourPrevu } from '../../domain/formats';
import { resumerExercice, resumerFinition } from '../../domain/textes';
import { couleurs, polices, tailles } from '../theme';

type Props = {
  jour: JourPrevu;
  cestAujourdhui: boolean;
};

// Un jour du programme : le nom de la séance et la liste des exercices
export function CarteJour({ jour, cestAujourdhui }: Props) {
  return (
    <View style={[styles.carte, cestAujourdhui && styles.carteDuJour]}>
      <Text style={[styles.titre, cestAujourdhui && styles.titreDuJour]}>
        {NOMS_DES_JOURS[jour.weekday]} – {jour.session}
      </Text>

      {jour.exercises.map((exo, i) => (
        <Ligne key={i} nom={exo.name} detail={resumerExercice(exo)} />
      ))}

      {jour.finishers.map((supplice, i) => (
        <Ligne key={i} nom={supplice.name} detail={resumerFinition(supplice)} />
      ))}
    </View>
  );
}

function Ligne({ nom, detail }: { nom: string; detail: string }) {
  return (
    <View style={styles.ligne}>
      <Text style={styles.nom}>{nom}</Text>
      <Text style={styles.detail}>{detail}</Text>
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
  carteDuJour: {
    borderColor: couleurs.jauneQuiPique,
  },
  titre: {
    color: couleurs.texte,
    fontFamily: polices.titre,
    fontSize: 22,
    textTransform: 'uppercase',
  },
  titreDuJour: {
    color: couleurs.jauneQuiPique,
  },
  ligne: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: tailles.marge,
    marginTop: 10,
  },
  nom: {
    color: couleurs.texte,
    fontSize: 15,
    flex: 1,
  },
  detail: {
    color: couleurs.texteDiscret,
    fontSize: 15,
  },
});
