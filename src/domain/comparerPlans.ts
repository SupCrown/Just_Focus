import { ecrireDateCourte } from './dates';
import { CoachPlan, estUnJourDeRepos } from './formats';
import { compter } from './textes';

type Comparaison = { seances: number; hausses: number; baisses: number };

// Compare les charges, exercice par exercice, dans les séances qui portent le même nom
export function comparerPlans(nouveau: CoachPlan, actuel: CoachPlan): Comparaison {
  const resultat: Comparaison = { seances: 0, hausses: 0, baisses: 0 };

  for (const jour of nouveau.days) {
    if (!estUnJourDeRepos(jour)) resultat.seances++;
    const jourActuel = actuel.days.find((j) => j.session === jour.session);

    for (const exo of jour.exercises) {
      const kgActuels = jourActuel?.exercises.find((e) => e.name === exo.name)?.kg ?? null;
      if (exo.kg === null || kgActuels === null) continue;

      if (exo.kg > kgActuels) resultat.hausses++;
      if (exo.kg < kgActuels) resultat.baisses++;
    }
  }

  return resultat;
}

// "Semaine du 21/12 : 5 séances, 3 charges en hausse"
export function resumerPlan(nouveau: CoachPlan, actuel: CoachPlan): string {
  const { seances, hausses, baisses } = comparerPlans(nouveau, actuel);

  const morceaux = [compter(seances, 'séance')];
  if (hausses > 0) morceaux.push(`${compter(hausses, 'charge')} en hausse`);
  if (baisses > 0) morceaux.push(`${compter(baisses, 'charge')} en baisse`);
  if (hausses + baisses === 0) morceaux.push('mêmes charges');

  return `Semaine du ${ecrireDateCourte(nouveau.weekStart)} : ${morceaux.join(', ')}`;
}
