import { useFocusEffect } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  ExerciceConnu,
  lireDernieresSeances,
  lireExercicesConnus,
  SeanceResumee,
} from '../../data/historique';
import { JourneeComplete, lireJournees } from '../../data/journees';
import { lireMesures, Mesure } from '../../data/mesures';
import { ajouterJours, ecrireDate } from '../../domain/dates';
import { moyenneSur7Jours, Point, tendanceDeLaSemaine } from '../../domain/suivi';
import { ecrireKg, ecrireQuantite } from '../../domain/textes';
import { Carte } from '../composants/Carte';
import { Courbe } from '../composants/Courbe';
import { Ecran } from '../composants/Ecran';
import { LigneBouton } from '../composants/LigneBouton';
import { couleurs, polices, tailles } from '../theme';
import { useDateDuJour } from '../useDateDuJour';
import { ExerciceEcran } from './ExerciceEcran';

const DE_1_A_5 = { min: 1, max: 5 };

export function HistoriqueEcran() {
  const db = useSQLiteContext();
  const date = useDateDuJour();
  const [mesures, setMesures] = useState<Mesure[]>([]);
  const [journees, setJournees] = useState<JourneeComplete[]>([]);
  const [exercices, setExercices] = useState<ExerciceConnu[]>([]);
  const [seances, setSeances] = useState<SeanceResumee[]>([]);
  const [exoOuvert, setExoOuvert] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      lireMesures(db, ajouterJours(date, -89), date).then(setMesures);
      lireJournees(db, ajouterJours(date, -29), date).then(setJournees);
      lireExercicesConnus(db).then(setExercices);
      lireDernieresSeances(db, 10).then(setSeances);
    }, [db, date])
  );

  const fermerExo = useCallback(() => setExoOuvert(null), []);

  if (exoOuvert) {
    return <ExerciceEcran nom={exoOuvert} onFini={fermerExo} />;
  }

  const poids = enPoints(mesures, (m) => m.poids_kg);
  const taille = enPoints(mesures, (m) => m.tour_de_taille_cm);

  return (
    <Ecran titre="Historique">
      <Carte titre="Poids">
        <ResumePoids poids={poids} date={date} />
        <Courbe titre="Pesées (3 mois)" points={poids} unite="kg" ecartMini={2} />
        {taille.length > 0 && (
          <Courbe titre="Tour de taille (3 mois)" points={taille} unite="cm" ecartMini={4} />
        )}
      </Carte>

      <Carte titre="Check-in (30 jours)">
        <Courbe
          titre="Sommeil"
          points={enPoints(journees, (j) => j.sommeil_h)}
          unite="h"
          ecartMini={4}
        />
        <Courbe titre="Énergie" points={enPoints(journees, (j) => j.energie)} bornes={DE_1_A_5} />
        <Courbe titre="Moral" points={enPoints(journees, (j) => j.moral)} bornes={DE_1_A_5} />
      </Carte>

      <Carte titre="Exercices">
        {exercices.length === 0 && <Text style={styles.texte}>Rien avant la première séance.</Text>}
        {exercices.map((exo) => (
          <LigneBouton
            key={exo.nom}
            nom={exo.nom}
            detail={`${exo.fois} fois`}
            onPress={() => setExoOuvert(exo.nom)}
          />
        ))}
      </Carte>

      <Carte titre="Dernières séances">
        {seances.length === 0 && <Text style={styles.texte}>Aucune pour l'instant.</Text>}
        {seances.map((s) => (
          <View key={s.id} style={styles.seance}>
            <Text style={styles.nomSeance}>
              {ecrireDate(s.date)} – {s.nom}
            </Text>
            <Text style={styles.texte}>
              {s.series} {s.series > 1 ? 'séries' : 'série'}
              {s.ressenti !== '' && ` · ${s.ressenti}`}
            </Text>
            {s.douleur === 1 && (
              <Text style={styles.texte}>
                Douleur : {s.douleur_zone}
                {s.douleur_note !== '' && ` (${s.douleur_note})`}
              </Text>
            )}
          </View>
        ))}
      </Carte>
    </Ecran>
  );
}

function ResumePoids({ poids, date }: { poids: Point[]; date: string }) {
  const moyenne = moyenneSur7Jours(poids, date);
  const tendance = tendanceDeLaSemaine(poids, date);

  return (
    <>
      {moyenne !== null && (
        <>
          <Text style={styles.grosChiffre}>{ecrireKg(Math.round(moyenne * 10) / 10)}</Text>
          <Text style={styles.texte}>en moyenne sur 7 jours</Text>
        </>
      )}
      <Text style={styles.texte}>{expliquerTendance(tendance)}</Text>
      <Text style={styles.texte}>Vise environ −0,5 kg par semaine.</Text>
    </>
  );
}

function expliquerTendance(tendance: number | null): string {
  if (tendance === null) return 'Pas encore assez de pesées pour voir la tendance.';
  const ecart = ecrireQuantite(Math.abs(tendance));
  if (ecart === '0') return "Stable par rapport à la semaine d'avant.";
  return `${tendance > 0 ? '+' : '−'}${ecart} kg par rapport à la semaine d'avant.`;
}

// Garde seulement les jours où la valeur a été remplie
function enPoints<T extends { date: string }>(
  lignes: T[],
  lire: (ligne: T) => number | null
): Point[] {
  const points: Point[] = [];
  for (const ligne of lignes) {
    const valeur = lire(ligne);
    if (valeur !== null) points.push({ date: ligne.date, valeur });
  }
  return points;
}

const styles = StyleSheet.create({
  grosChiffre: {
    color: couleurs.texte,
    fontFamily: polices.titre,
    fontSize: 40,
    marginTop: 4,
  },
  texte: {
    color: couleurs.texteDiscret,
    fontSize: 15,
    lineHeight: 22,
  },
  seance: {
    paddingVertical: 10,
    borderBottomColor: couleurs.bordure,
    borderBottomWidth: tailles.bordure,
  },
  nomSeance: {
    color: couleurs.texte,
    fontSize: 16,
  },
});
