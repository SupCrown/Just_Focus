import { SQLiteDatabase } from 'expo-sqlite';

import { ajouterJours, jourDeLaSemaine, lundiDe } from '../domain/dates';
import { CoachPlan, estUnJourDeRepos } from '../domain/formats';
import { JourResume } from '../domain/jours';
import { lireJournees } from './journees';
import { trouverPlan } from './plans';

type Travail = { date: string; nom: string; series: number; tonnage: number; records: number };
type Assiette = { date: string; kcal: number; proteines: number };

// Toutes les journées entre deux dates, même celles où il ne s'est rien passé
export async function lireJours(
  db: SQLiteDatabase,
  du: string,
  au: string
): Promise<JourResume[]> {
  const travail = await db.getAllAsync<Travail>(
    `SELECT seances.date AS date, seances.nom AS nom, COUNT(series.id) AS series,
            COALESCE(SUM(series.kg * series.reps), 0) AS tonnage,
            COALESCE(SUM(series.record), 0) AS records
     FROM seances
     LEFT JOIN exercices ON exercices.seance_id = seances.id
     LEFT JOIN series ON series.exercice_id = exercices.id
     WHERE seances.finie = 1 AND seances.date BETWEEN ? AND ?
     GROUP BY seances.id
     ORDER BY seances.id`,
    du,
    au
  );
  const assiettes = await db.getAllAsync<Assiette>(
    `SELECT repas.date AS date, SUM(ingredients.kcal) AS kcal,
            SUM(ingredients.proteines) AS proteines
     FROM repas
     JOIN ingredients ON ingredients.repas_id = repas.id
     WHERE repas.valide = 1 AND repas.date BETWEEN ? AND ?
     GROUP BY repas.date`,
    du,
    au
  );
  const journees = await lireJournees(db, du, au);

  const jours: JourResume[] = [];
  let plan: CoachPlan | null = null;

  for (let date = du; date <= au; date = ajouterJours(date, 1)) {
    // Le programme ne change qu'une fois par semaine, pas la peine de le relire tous les jours
    if (date === du || date === lundiDe(date)) plan = await trouverPlan(db, date);
    const prevu = plan?.days.find((j) => j.weekday === jourDeLaSemaine(date));

    const seances = travail.filter((t) => t.date === date);
    const somme = (lire: (t: Travail) => number) => seances.reduce((n, t) => n + lire(t), 0);
    const assiette = assiettes.find((a) => a.date === date);
    const journee = journees.find((j) => j.date === date);

    jours.push({
      date,
      seance: seances.map((t) => t.nom).join(' + ') || null,
      repos: plan !== null && (!prevu || estUnJourDeRepos(prevu)),
      series: somme((t) => t.series),
      tonnage: somme((t) => t.tonnage),
      records: somme((t) => t.records),
      kcal: assiette?.kcal ?? 0,
      proteines: assiette?.proteines ?? 0,
      gourdes: journee?.gourdes ?? 0,
      checkIn: journee?.check_in === 1,
      sommeil: journee?.sommeil_h ?? null,
      energie: journee?.energie ?? null,
      moral: journee?.moral ?? null,
      creatine: journee?.creatine === 1,
      gainage: journee?.gainage === 1,
      pas: journee?.pas ?? 0,
      cardio: journee?.cardio_min ?? 0,
    });
  }
  return jours;
}
