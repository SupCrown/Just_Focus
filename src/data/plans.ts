import { SQLiteDatabase } from 'expo-sqlite';

import { aujourdhui } from '../domain/dates';
import { CoachPlan } from '../domain/formats';
import { lirePlan } from '../domain/lirePlan';
import { chargeVisee, Serie } from '../domain/progression';

// On ajoute toujours une nouvelle ligne, donc l'ancien plan reste en archive.
export async function enregistrerPlan(db: SQLiteDatabase, plan: CoachPlan) {
  await db.runAsync(
    'INSERT INTO plans (semaine, contenu, ajoute_le) VALUES (?, ?, ?)',
    plan.weekStart,
    JSON.stringify(plan),
    aujourdhui()
  );
}

// Le plan à suivre à une date donnée : le plus récent qui a déjà commencé.
// Un plan importé le dimanche pour lundi attend donc sagement lundi.
// S'il n'y en a pas de nouveau, on garde l'ancien. La flemme n'est pas une excuse.
export async function trouverPlan(db: SQLiteDatabase, date: string): Promise<CoachPlan | null> {
  const enCours = await db.getFirstAsync<{ contenu: string }>(
    'SELECT contenu FROM plans WHERE semaine <= ? ORDER BY semaine DESC, id DESC LIMIT 1',
    date
  );

  return enCours ? lirePlan(JSON.parse(enCours.contenu)) : null;
}

// Remplace un exercice dans le programme, pour toutes les semaines à venir.
// Comme d'habitude c'est un nouveau plan : l'ancien reste en archive.
export async function remplacerDansLePlan(
  db: SQLiteDatabase,
  date: string,
  nomSeance: string,
  ancien: string,
  nouveau: string
) {
  const plan = await trouverPlan(db, date);
  if (!plan) return;

  for (const jour of plan.days) {
    if (jour.session !== nomSeance) continue;
    for (const exo of jour.exercises) {
      if (exo.name !== ancien) continue;
      exo.name = nouveau;
      // La charge et la note étaient pour l'ancien exo
      exo.kg = null;
      exo.note = '';
    }
  }

  await enregistrerPlan(db, plan);
}

// Le même plan, mais avec les charges à jour (progression + charges "à caler" déjà trouvées)
export async function trouverPlanDuMoment(
  db: SQLiteDatabase,
  date: string
): Promise<CoachPlan | null> {
  const plan = await trouverPlan(db, date);
  if (!plan) return null;

  for (const jour of plan.days) {
    for (const exo of jour.exercises) {
      const memeSeance = await seriesDeLaDerniereFois(db, exo.name, plan.weekStart, jour.session);
      const nImporteOu = await seriesDeLaDerniereFois(db, exo.name);
      exo.kg = chargeVisee(exo, plan.weekStart, date, memeSeance, nImporteOu);
    }
  }

  return plan;
}

// Les séries de la dernière fois que j'ai fait cet exercice (séances terminées seulement).
// On peut demander "depuis telle date" et "dans telle séance".
export async function seriesDeLaDerniereFois(
  db: SQLiteDatabase,
  nomExo: string,
  depuis = '',
  nomSeance: string | null = null
): Promise<Serie[]> {
  const derniere = await db.getFirstAsync<{ id: number }>(
    `SELECT exercices.id FROM exercices
     JOIN seances ON seances.id = exercices.seance_id
     WHERE exercices.nom = ?
       AND seances.finie = 1
       AND seances.date >= ?
       AND (? IS NULL OR seances.nom = ?)
       AND EXISTS (SELECT 1 FROM series WHERE series.exercice_id = exercices.id)
     ORDER BY seances.date DESC, exercices.id DESC
     LIMIT 1`,
    nomExo,
    depuis,
    nomSeance,
    nomSeance
  );

  if (!derniere) return [];

  return db.getAllAsync<Serie>(
    'SELECT kg, reps FROM series WHERE exercice_id = ? ORDER BY numero',
    derniere.id
  );
}
