import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { lireHistoriqueExercice, PassageExercice } from '../../data/historique';
import { ecrireDate } from '../../domain/dates';
import { meilleureSerie } from '../../domain/progression';
import { ecrireKg } from '../../domain/textes';
import { Carte } from '../composants/Carte';
import { Courbe } from '../composants/Courbe';
import { Ecran } from '../composants/Ecran';
import { GrosBouton } from '../composants/GrosBouton';
import { couleurs, tailles } from '../theme';
import { useBoutonRetour } from '../useBoutonRetour';

type Props = {
  nom: string;
  onFini: () => void;
};

// Tout le passé d'un exercice : la courbe, puis chaque séance
export function ExerciceEcran({ nom, onFini }: Props) {
  const db = useSQLiteContext();
  const [passages, setPassages] = useState<PassageExercice[]>([]);

  useBoutonRetour(onFini);

  useEffect(() => {
    lireHistoriqueExercice(db, nom).then(setPassages);
  }, [db, nom]);

  const points = passages.map((p) => {
    const best = meilleureSerie(p.series);
    return { date: p.date, valeur: best.kg * best.reps };
  });

  return (
    <Ecran titre={nom}>
      <Carte>
        <Courbe titre="Meilleure série (charge × reps)" points={points} ecartMini={100} />
      </Carte>

      <Carte titre="Séances">
        {/* La plus récente en haut. slice() sinon reverse() retourne aussi la courbe.
            Oui, j'ai eu une courbe à l'envers. J'ai cru que je régressais. */}
        {passages
          .slice()
          .reverse()
          .map((p) => (
            <View key={p.id} style={styles.passage}>
              <Text style={styles.date}>{ecrireDate(p.date)}</Text>
              <Text style={styles.series}>
                {p.series.map((s) => `${ecrireKg(s.kg)} × ${s.reps}`).join('  ·  ')}
              </Text>
            </View>
          ))}
      </Carte>

      <GrosBouton texte="Retour" discret onPress={onFini} />
    </Ecran>
  );
}

const styles = StyleSheet.create({
  passage: {
    paddingVertical: 10,
    borderBottomColor: couleurs.bordure,
    borderBottomWidth: tailles.bordure,
  },
  date: {
    color: couleurs.texteDiscret,
    fontSize: 14,
  },
  series: {
    color: couleurs.texte,
    fontSize: 16,
    lineHeight: 24,
  },
});
