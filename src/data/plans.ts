import { SQLiteDatabase } from 'expo-sqlite';

import { aujourdhui } from '../domain/dates';
import { CoachPlan } from '../domain/formats';
import { lirePlan } from '../domain/lirePlan';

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
