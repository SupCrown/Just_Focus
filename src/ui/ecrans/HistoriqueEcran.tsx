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
import { compter, ecrireKg, ecrireQuantite } from '../../domain/textes';
import { Carte } from '../composants/Carte';
import { CarteCapsule } from '../composants/CarteCapsule';
import { CarteMuscles } from '../composants/CarteMuscles';
import { Courbe } from '../composants/Courbe';
import { Ecran } from '../composants/Ecran';
import { LigneBouton } from '../composants/LigneBouton';
import { couleurs, polices, textes } from '../theme';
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
    <Ecran titre="Historique" surTitre="Tes progrès">
      <CarteMuscles date={date} />

      <Carte titre="Poids" icone="scale-bathroom">
        <ResumePoids poids={poids} date={date} />
        <Courbe titre="Pesées (3 mois)" points={poids} unite="kg" ecartMini={2} />
        {taille.length > 0 && (
          <Courbe titre="Tour de taille (3 mois)" points={taille} unite="cm" ecartMini={4} />
        )}
      </Carte>

      <Carte titre="Check-in" icone="sleep" aDroite="30 jours">
        <Courbe
          titre="Sommeil"
          points={enPoints(journees, (j) => j.sommeil_h)}
          unite="h"
          ecartMini={4}
        />
        <Courbe titre="Énergie" points={enPoints(journees, (j) => j.energie)} bornes={DE_1_A_5} />
        <Courbe titre="Moral" points={enPoints(journees, (j) => j.moral)} bornes={DE_1_A_5} />
      </Carte>

      <Carte titre="Records" icone="trophy">
        {exercices.length === 0 && <Text style={textes.discret}>Rien avant la première séance.</Text>}
        {exercices.map((exo) => (
          <LigneBouton
            key={exo.nom}
            nom={exo.nom}
            sousNom={`Fait ${exo.fois} fois`}
            detail={`${ecrireKg(exo.kg)} × ${exo.reps}`}
            onPress={() => setExoOuvert(exo.nom)}
          />
        ))}
      </Carte>

      <CarteCapsule date={date} />

      <Carte titre="Dernières séances" icone="history">
        {seances.length === 0 && <Text style={textes.discret}>Aucune pour l'instant.</Text>}
        {seances.map((s) => (
          <View key={s.id} style={styles.seance}>
            <Text style={textes.titre}>{s.nom}</Text>
            <Text style={textes.discret}>
              {ecrireDate(s.date)} · {compter(s.series, 'série')}
            </Text>
            {s.ressenti !== '' && <Text style={textes.discret}>{s.ressenti}</Text>}
            {s.douleur === 1 && (
              <Text style={textes.discret}>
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
    fontSize: 58,
    lineHeight: 70,
    marginTop: 8,
  },
  tendance: {
    marginTop: 10,
  },
  seance: {
    paddingVertical: 10,
    borderTopColor: couleurs.bordure,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
