import { SQLiteDatabase } from 'expo-sqlite';

import { Corps } from '../domain/diete';
import { CoachPlan } from '../domain/formats';
import { lirePlan } from '../domain/lirePlan';
import { Reponses } from '../domain/programme';
import { programmerRappels } from './notifications';
import planDeDepart from './planDeDepart.json';
import { enregistrerPlan } from './plans';
import { ecrireReglage, lireReglage, oublierObjectif } from './reglages';

// Pas encore de programme = premier lancement
export async function programmeExiste(db: SQLiteDatabase): Promise<boolean> {
  const ligne = await db.getFirstAsync<{ id: number }>('SELECT id FROM plans LIMIT 1');
  return ligne !== null;
}

// Mon programme à moi, celui du tout début. Il reste là en souvenir, et parce que je m'en sers.
export function planDeJosua(lundi: string): CoachPlan {
  return { ...lirePlan(planDeDepart), weekStart: lundi };
}

export async function adopterPlan(db: SQLiteDatabase, plan: CoachPlan) {
  await enregistrerPlan(db, plan);
  // Un nouveau programme arrive avec ses calories, les anciennes ne comptent plus
  await oublierObjectif(db);
  await programmerRappels(db);
}

// Ce qu'on a répondu aux questions. null = profil Josua, il n'a rien demandé.
export type MesReponses = { reponses: Reponses; corps: Corps } | null;

export async function lireReponses(db: SQLiteDatabase): Promise<MesReponses> {
  return lireReglage<MesReponses>(db, 'reponses', null);
}

export async function ecrireReponses(db: SQLiteDatabase, mesReponses: MesReponses) {
  await ecrireReglage(db, 'reponses', mesReponses);
}
