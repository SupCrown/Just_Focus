import { StyleSheet, Text, View } from 'react-native';

import { BilanDeSeance } from '../../domain/seance';
import { ecrireNombre } from '../../domain/textes';
import { couleurs, polices, textes } from '../theme';

// Les chiffres de fin de séance : la seule raison pour laquelle je fais la dernière série
export function ChiffresDeSeance({ bilan }: { bilan: BilanDeSeance }) {
  return (
    <View style={styles.ligne}>
      <Chiffre valeur={String(bilan.series)} nom={bilan.series > 1 ? 'séries' : 'série'} />
      <Chiffre valeur={ecrireNombre(bilan.tonnage)} nom="kg soulevés" />
      {bilan.minutes !== null && <Chiffre valeur={String(bilan.minutes)} nom="minutes" />}
      {bilan.records > 0 && (
        <Chiffre
          valeur={String(bilan.records)}
          nom={bilan.records > 1 ? 'records' : 'record'}
          important
        />
      )}
    </View>
  );
}

type ChiffreProps = { valeur: string; nom: string; important?: boolean };

function Chiffre({ valeur, nom, important = false }: ChiffreProps) {
  return (
    <View>
      <Text style={[styles.valeur, important && styles.important]}>{valeur}</Text>
      <Text style={textes.etiquette}>{nom}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  ligne: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 24,
    rowGap: 8,
    marginTop: 10,
  },
  valeur: {
    color: couleurs.texte,
    fontFamily: polices.titre,
    fontSize: 38,
    lineHeight: 42,
  },
  important: {
    color: couleurs.jauneQuiPique,
  },
});
