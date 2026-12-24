import { useFocusEffect } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { lireJours } from '../../data/jours';
import { lireMesures, Mesure } from '../../data/mesures';
import { lireConstantesEntre } from '../../data/sante';
import { ajouterJours, ecrireDateCourte } from '../../domain/dates';
import { JourResume } from '../../domain/jours';
import { CleSante, Mesures } from '../../domain/sante';
import { enPoints, moyenneSur7Jours, Point, tendanceDeLaSemaine } from '../../domain/suivi';
import { ecrireKg, ecrireQuantite } from '../../domain/textes';
import { Carte } from '../composants/Carte';
import { CarteEnquete } from '../composants/CarteEnquete';
import { Courbe } from '../composants/Courbe';
import { Frise } from '../composants/Frise';
import { useSante } from '../SanteProvider';
import { textes } from '../theme';

const JOURS_ENQUETE = 90;
const JOURS_FRISE = 28;

export function StatsCorps({ aujourdhui }: { aujourdhui: string }) {
  const db = useSQLiteContext();
  const [mesures, setMesures] = useState<Mesure[]>([]);
  const [jours, setJours] = useState<JourResume[]>([]);
  const [montre, setMontre] = useState<Record<string, Mesures>>({});
  const { recu } = useSante();

  useFocusEffect(
    useCallback(() => {
      const debut = ajouterJours(aujourdhui, 1 - JOURS_ENQUETE);
      lireMesures(db, debut, aujourdhui).then(setMesures);
      lireJours(db, debut, aujourdhui).then(setJours);
      lireConstantesEntre(db, ajouterJours(aujourdhui, 1 - JOURS_FRISE), aujourdhui).then(setMontre);
    }, [db, aujourdhui, recu])
  );

  const poids = enPoints(mesures, (m) => m.poids_kg);
  const taille = enPoints(mesures, (m) => m.tour_de_taille_cm);
  const frise = jours.slice(-JOURS_FRISE);

  return (
    <>
      <Carte titre="Poids" icone="scale-bathroom">
        <ResumePoids poids={poids} date={aujourdhui} />
        <Courbe titre="Pesées (3 mois)" points={poids} unite="kg" ecartMini={2} />
        {taille.length > 0 && (
          <Courbe titre="Tour de taille (3 mois)" points={taille} unite="cm" ecartMini={4} />
        )}
      </Carte>

      <Carte titre="La forme" icone="heart-pulse" aDroite="4 semaines">
        <Frise nom="Sommeil" valeurs={frise.map((j) => j.sommeil)} min={5} max={8.5} unite="h" />
        <Frise nom="Énergie" valeurs={frise.map((j) => j.energie)} min={1} max={5} unite="/ 5" />
        <Frise nom="Moral" valeurs={frise.map((j) => j.moral)} min={1} max={5} unite="/ 5" />
        {frise.length > 0 && (
          <View style={styles.dates}>
            <Text style={textes.discret}>{ecrireDateCourte(frise[0].date)}</Text>
            <Text style={textes.discret}>aujourd'hui</Text>
          </View>
        )}
        <Text style={textes.discret}>Une case par jour. Plus c'est vif, mieux c'était.</Text>
      </Carte>

      {Object.keys(montre).length > 0 && (
        <CarteDeLaMontre montre={montre} dates={frise.map((j) => j.date)} />
      )}
      <CarteEnquete jours={jours} />
    </>
  );
}

type MontreProps = { montre: Record<string, Mesures>; dates: string[] };

function CarteDeLaMontre({ montre, dates }: MontreProps) {
  const points = (cle: CleSante): Point[] =>
    Object.entries(montre).flatMap(([date, m]) => {
      const valeur = m[cle];
      return valeur === undefined ? [] : [{ date, valeur }];
    });
  const pas = dates.map((date) => montre[date]?.pas ?? null);
  // La journée d'aujourd'hui n'est pas finie, elle ferait plonger la courbe pour rien
  const calories = points('calories').filter((p) => p.date !== dates[dates.length - 1]);
  const repos = points('repos');

  return (
    <Carte titre="La montre" icone="watch" aDroite="4 semaines">
      <Frise nom="Pas" valeurs={pas} min={2000} max={10000} unite="/ jour" />
      {calories.length > 0 && (
        <Courbe titre="Calories dépensées" points={calories} unite="kcal" ecartMini={400} />
      )}
      {repos.length > 0 && (
        <Courbe titre="Cœur au repos" points={repos} unite="bpm" ecartMini={10} />
      )}
    </Carte>
  );
}

function ResumePoids({ poids, date }: { poids: Point[]; date: string }) {
  const moyenne = moyenneSur7Jours(poids, date);
  const tendance = tendanceDeLaSemaine(poids, date);

  return (
    <>
      {moyenne !== null && (
        <>
          <Text style={[textes.affiche, styles.poids]}>
            {ecrireKg(Math.round(moyenne * 10) / 10)}
          </Text>
          <Text style={textes.etiquette}>en moyenne sur 7 jours</Text>
        </>
      )}
      <Text style={[textes.courant, styles.tendance]}>{expliquerTendance(tendance)}</Text>
      <Text style={textes.discret}>Vise environ −0,5 kg par semaine.</Text>
    </>
  );
}

function expliquerTendance(tendance: number | null): string {
  if (tendance === null) return 'Pas encore assez de pesées pour voir la tendance.';
  const ecart = ecrireQuantite(Math.abs(tendance));
  if (ecart === '0') return "Stable par rapport à la semaine d'avant.";
  return `${tendance > 0 ? '+' : '−'}${ecart} kg par rapport à la semaine d'avant.`;
}

const styles = StyleSheet.create({
  poids: {
    fontSize: 58,
    lineHeight: 64,
    marginTop: 6,
  },
  tendance: {
    marginTop: 10,
  },
  dates: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
    marginBottom: 10,
  },
});
