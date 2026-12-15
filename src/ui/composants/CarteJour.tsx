import { StyleSheet, Text, View } from 'react-native';

import { NOMS_DES_JOURS } from '../../domain/dates';
import { JourPrevu } from '../../domain/formats';
import { resumerExercice, resumerFinition } from '../../domain/textes';
import { couleurs, tailles } from '../theme';
import { Carte } from './Carte';
import { GrosBouton } from './GrosBouton';

type Props = {
  jour: JourPrevu;
  cestAujourdhui: boolean;
  onCommencer: () => void;
};

// Un jour du programme : le nom de la séance et la liste des exercices
export function CarteJour({ jour, cestAujourdhui, onCommencer }: Props) {
  const ilFautBosser = jour.exercises.length > 0;

  return (
    <Carte titre={`${NOMS_DES_JOURS[jour.weekday]} – ${jour.session}`} enAvant={cestAujourdhui}>
      {jour.exercises.map((exo, i) => (
        <Ligne key={i} nom={exo.name} detail={resumerExercice(exo)} />
      ))}

      {jour.finishers.map((supplice, i) => (
        <Ligne key={i} nom={supplice.name} detail={resumerFinition(supplice)} />
      ))}

      {ilFautBosser && (
        <GrosBouton texte="Commencer" discret={!cestAujourdhui} onPress={onCommencer} />
      )}
    </Carte>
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
