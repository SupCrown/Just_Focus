import { useFocusEffect } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { lireSeancesFinies } from '../../data/seances';
import { MUSCLES } from '../../domain/catalogue';
import { ajouterJours, lundiDe } from '../../domain/dates';
import { direLesOublies, SERIES_CONSEILLEES } from '../../domain/muscles';
import { seriesParMuscle } from '../../domain/programme';
import { ecrireQuantite } from '../../domain/textes';
import { textes } from '../theme';
import { BarreBlocs } from './BarreBlocs';
import { Carte } from './Carte';
import { Choix } from './Choix';
import { Silhouette } from './Silhouette';

const SEMAINES = [
  { valeur: 0, nom: 'Cette semaine' },
  { valeur: 1, nom: 'La semaine d’avant' },
];

// Quels muscles ont travaillé dans la semaine, sur un dessin puis en chiffres
export function CarteMuscles({ date }: { date: string }) {
  const db = useSQLiteContext();
  const [semaine, setSemaine] = useState(0);
  const [total, setTotal] = useState(() => seriesParMuscle([]));

  useFocusEffect(
    useCallback(() => {
      async function compter() {
        const lundi = ajouterJours(lundiDe(date), -7 * semaine);
        const seances = await lireSeancesFinies(db, lundi, ajouterJours(lundi, 6));
        const exos = seances.flatMap((seance) => seance.exercices);
        // On compte les séries faites, pas celles que j'avais prévu de faire. Nuance.
        setTotal(seriesParMuscle(exos.map((e) => ({ name: e.nom, sets: e.series.length }))));
      }
      compter();
    }, [db, date, semaine])
  );

  return (
    <Carte titre="Carte des muscles" icone="human">
      <Choix options={SEMAINES} choisi={semaine} onChoisir={setSemaine} />
      <Silhouette total={total} />
      <Text style={textes.courant}>{direLesOublies(total)}</Text>

      <View style={styles.liste}>
        {MUSCLES.map((muscle) => (
          <View key={muscle} style={styles.ligne}>
            <Text style={[textes.courant, styles.nom]}>{muscle}</Text>
            <View style={styles.barre}>
              <BarreBlocs
                rempli={total[muscle] / SERIES_CONSEILLEES}
                blocs={SERIES_CONSEILLEES}
                hauteur={10}
              />
            </View>
            <Text style={[textes.discret, styles.nombre]}>{ecrireQuantite(total[muscle])}</Text>
          </View>
        ))}
      </View>
      <Text style={textes.discret}>
        En séries. Vise environ {SERIES_CONSEILLEES} par muscle et par semaine. Un muscle qui aide
        compte pour une demie.
      </Text>
    </Carte>
  );
}

const styles = StyleSheet.create({
  liste: {
    marginVertical: 12,
  },
  ligne: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 30,
  },
  nom: {
    width: 96,
    textTransform: 'capitalize',
  },
  barre: {
    flex: 1,
  },
  nombre: {
    width: 36,
    textAlign: 'right',
  },
});
