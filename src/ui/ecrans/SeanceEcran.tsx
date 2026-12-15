import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';

import { trouverPlan } from '../../data/plans';
import { aujourdhui, jourDeLaSemaine } from '../../domain/dates';
import { CoachPlan } from '../../domain/formats';
import { CarteJour } from '../composants/CarteJour';
import { Ecran } from '../composants/Ecran';

// Pour l'instant : le programme de la semaine, lu dans la base.
// La vraie séance avec les charges et le minuteur arrive juste après.
export function SeanceEcran() {
  const db = useSQLiteContext();
  const [plan, setPlan] = useState<CoachPlan | null>(null);
  const date = aujourdhui();

  useEffect(() => {
    trouverPlan(db, date).then(setPlan);
  }, [db, date]);

  return (
    <Ecran titre="Séance">
      {plan?.days.map((jour) => (
        <CarteJour
          key={jour.weekday}
          jour={jour}
          cestAujourdhui={jour.weekday === jourDeLaSemaine(date)}
        />
      ))}
    </Ecran>
  );
}
