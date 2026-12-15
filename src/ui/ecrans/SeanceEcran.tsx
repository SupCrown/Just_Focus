import { useFocusEffect } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';

import { trouverPlanDuMoment } from '../../data/plans';
import { commencerSeance, Seance, trouverSeanceEnCours } from '../../data/seances';
import { jourDeLaSemaine } from '../../domain/dates';
import { CoachPlan, JourPrevu } from '../../domain/formats';
import { CarteJour } from '../composants/CarteJour';
import { Ecran } from '../composants/Ecran';
import { useDateDuJour } from '../useDateDuJour';
import { SeanceEnCours } from './SeanceEnCours';

// Deux écrans en un : la séance si elle est commencée, sinon le programme de la semaine
export function SeanceEcran() {
  const db = useSQLiteContext();
  const date = useDateDuJour();
  const [plan, setPlan] = useState<CoachPlan | null>(null);
  const [seance, setSeance] = useState<Seance | null>(null);

  const recharger = useCallback(async () => {
    setSeance(await trouverSeanceEnCours(db));
    setPlan(await trouverPlanDuMoment(db, date));
  }, [db, date]);

  useFocusEffect(
    useCallback(() => {
      recharger();
    }, [recharger])
  );

  async function commencer(jour: JourPrevu) {
    await commencerSeance(db, date, jour);
    await recharger();
  }

  if (seance) {
    const jour = plan?.days.find((j) => j.session === seance.nom);
    return (
      <SeanceEnCours
        key={seance.id}
        seance={seance}
        finitions={jour?.finishers ?? []}
        onChange={recharger}
      />
    );
  }

  return (
    <Ecran titre="Séance">
      {plan?.days.map((jour) => (
        <CarteJour
          key={jour.weekday}
          jour={jour}
          cestAujourdhui={jour.weekday === jourDeLaSemaine(date)}
          onCommencer={() => commencer(jour)}
        />
      ))}
    </Ecran>
  );
}
