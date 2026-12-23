import { useFocusEffect } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { lireJours } from '../../data/jours';
import { trouverPlan } from '../../data/plans';
import { lireObjectif } from '../../data/reglages';
import { Bilan } from '../../domain/bouffe';
import { ajouterJours, ecrireDateCourte, lundiDe } from '../../domain/dates';
import { ecrireLaUne } from '../../domain/journal';
import { JourResume } from '../../domain/jours';
import { resumerSemaine } from '../../domain/semaine';
import { BarresSemaine } from '../composants/BarresSemaine';
import { Carte } from '../composants/Carte';
import { CarteBingo } from '../composants/CarteBingo';
import { Fleche } from '../composants/Fleche';
import { LaUne } from '../composants/LaUne';
import { Tuiles } from '../composants/Tuiles';
import { couleurs, polices, textes } from '../theme';

type Props = {
  aujourdhui: string;
  onOuvrir: (date: string) => void;
};

type Contenu = { lundi: string; jours: JourResume[]; avant: JourResume[]; objectif: Bilan };

export function StatsSemaine({ aujourdhui, onOuvrir }: Props) {
  const db = useSQLiteContext();
  const [semainesEnArriere, setSemainesEnArriere] = useState(0);
  const [contenu, setContenu] = useState<Contenu | null>(null);

  useFocusEffect(
    useCallback(() => {
      async function charger() {
        const lundi = ajouterJours(lundiDe(aujourdhui), -7 * semainesEnArriere);
        const plan = await trouverPlan(db, lundi);
        setContenu({
          lundi,
          jours: await lireJours(db, lundi, ajouterJours(lundi, 6)),
          avant: await lireJours(db, ajouterJours(lundi, -7), ajouterJours(lundi, -1)),
          objectif: plan ? await lireObjectif(db, plan) : { kcal: 0, proteines: 0 },
        });
      }
      charger();
    }, [db, aujourdhui, semainesEnArriere])
  );

  if (!contenu) return null;

  const { lundi, jours, avant, objectif } = contenu;
  // Le mardi, on compare avec lundi + mardi d'avant. Comparer 2 jours avec 7, c'est de la torture.
  const vecus = jours.filter((jour) => jour.date <= aujourdhui);
  const semaine = resumerSemaine(vecus, objectif);
  const reference = resumerSemaine(avant.slice(0, vecus.length), objectif);
  const enCours = semainesEnArriere === 0;

  return (
    <>
      <Carte>
        <View style={styles.entete}>
          <Fleche
            nom="Semaine d’avant"
            icone="chevron-left"
            onPress={() => setSemainesEnArriere(semainesEnArriere + 1)}
          />
          <View style={styles.titres}>
            <Text style={textes.titre}>{enCours ? 'Cette semaine' : `Semaine du ${ecrireDateCourte(lundi)}`}</Text>
            <Text style={textes.discret}>Touche un jour pour l'ouvrir</Text>
          </View>
          <Fleche
            nom="Semaine d’après"
            icone="chevron-right"
            cachee={enCours}
            onPress={() => setSemainesEnArriere(semainesEnArriere - 1)}
          />
        </View>

        <View style={styles.score}>
          <Text style={styles.grosChiffre}>{semaine.remplie}</Text>
          <Text style={[textes.etiquette, styles.explication]}>
            % de tes journées remplies : séance, bouffe, eau, sommeil et check-in
          </Text>
        </View>
        <BarresSemaine
          jours={jours}
          objectif={objectif}
          aujourdhui={aujourdhui}
          onOuvrir={onOuvrir}
        />
      </Carte>

      <Tuiles
        tuiles={[
          { nom: 'Séances', icone: 'dumbbell', valeur: semaine.seances, avant: reference.seances, unite: '' },
          { nom: 'Soulevé', icone: 'weight-kilogram', valeur: semaine.tonnage, avant: reference.tonnage, unite: 'kg' },
          { nom: 'Protéines', icone: 'food-drumstick', valeur: semaine.proteines, avant: reference.proteines, unite: 'g / jour' },
          { nom: 'Sommeil', icone: 'sleep', valeur: semaine.sommeil, avant: reference.sommeil, unite: 'h / nuit', precis: true },
        ]}
      />
      <Text style={[textes.discret, styles.note]}>
        {enCours
          ? 'Comparé aux mêmes jours de la semaine d’avant.'
          : 'Comparé à la semaine d’avant.'}
      </Text>

      <LaUne lundi={lundi} une={ecrireLaUne(lundi, semaine, reference)} />
      {enCours && <CarteBingo date={aujourdhui} />}
    </>
  );
}

const styles = StyleSheet.create({
  entete: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  titres: {
    flex: 1,
    alignItems: 'center',
  },
  score: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginTop: 14,
  },
  grosChiffre: {
    color: couleurs.jauneQuiPique,
    fontFamily: polices.affiche,
    fontSize: 72,
    lineHeight: 78,
    paddingRight: 6,
  },
  explication: {
    flex: 1,
  },
  note: {
    marginTop: -4,
    marginBottom: 16,
  },
});
