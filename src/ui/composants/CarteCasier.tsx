import { useFocusEffect } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Casier, lireLeCasier } from '../../data/excuses';
import { MOTIFS } from '../../domain/tribunal';
import { couleurs, polices, textes } from '../theme';
import { Carte } from './Carte';

// Toutes mes excuses, classées par popularité
export function CarteCasier() {
  const db = useSQLiteContext();
  const [casier, setCasier] = useState<Casier>([]);

  useFocusEffect(
    useCallback(() => {
      lireLeCasier(db).then(setCasier);
    }, [db])
  );

  return (
    <Carte titre="Casier judiciaire" icone="gavel">
      {casier.length === 0 && (
        <Text style={textes.discret}>
          Vierge. Si une séance saute, touche le jour en question pour passer au tribunal.
        </Text>
      )}
      {casier.map(({ motif, n }) => (
        <View key={motif} style={styles.ligne}>
          <Text style={[textes.courant, styles.nom]}>
            {MOTIFS.find((m) => m.valeur === motif)?.nom ?? motif}
          </Text>
          <Text style={styles.nombre}>× {n}</Text>
        </View>
      ))}
    </Carte>
  );
}

const styles = StyleSheet.create({
  ligne: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 40,
    borderTopColor: couleurs.bordure,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  nom: {
    flex: 1,
  },
  nombre: {
    color: couleurs.texte,
    fontFamily: polices.titre,
    fontSize: 20,
  },
});
