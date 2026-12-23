import { SQLiteDatabase } from 'expo-sqlite';

import { Bilan } from '../domain/bouffe';
import { CoachPlan } from '../domain/formats';
import { Rappels, RAPPELS_DE_BASE } from '../domain/rappels';

// Une petite table clé / valeur. La valeur est du JSON, donc on peut y ranger ce qu'on veut.
export async function lireReglage<T>(db: SQLiteDatabase, cle: string, parDefaut: T): Promise<T> {
  const ligne = await db.getFirstAsync<{ valeur: string }>(
    'SELECT valeur FROM reglages WHERE cle = ?',
    cle
  );
  return ligne ? JSON.parse(ligne.valeur) : parDefaut;
}

export async function ecrireReglage(db: SQLiteDatabase, cle: string, valeur: unknown) {
  await db.runAsync(
    'INSERT OR REPLACE INTO reglages (cle, valeur) VALUES (?, ?)',
    cle,
    JSON.stringify(valeur)
  );
}

// ---------- Rappels ----------

export async function lireRappels(db: SQLiteDatabase): Promise<Rappels> {
  // Les réglages de base d'abord, comme ça un nouveau rappel ajouté plus tard existe toujours
  return { ...RAPPELS_DE_BASE, ...(await lireReglage<Partial<Rappels>>(db, 'rappels', {})) };
}

export async function ecrireRappels(db: SQLiteDatabase, rappels: Rappels) {
  await ecrireReglage(db, 'rappels', rappels);
}

// ---------- Objectifs ----------

type ObjectifPerso = Bilan & { semaine: string };

// L'objectif vient du plan, sauf si je l'ai changé à la main pendant ce plan-là.
// Dès qu'un nouveau plan commence, c'est lui qui reprend la main.
export async function lireObjectif(db: SQLiteDatabase, plan: CoachPlan): Promise<Bilan> {
  const perso = await lireReglage<ObjectifPerso | null>(db, 'objectif', null);

  if (perso && perso.semaine === plan.weekStart) {
    return { kcal: perso.kcal, proteines: perso.proteines };
  }
  return { kcal: plan.targets.kcal, proteines: plan.targets.proteinG };
}

export async function ecrireObjectif(db: SQLiteDatabase, plan: CoachPlan, objectif: Bilan) {
  await ecrireReglage(db, 'objectif', { ...objectif, semaine: plan.weekStart });
}

export async function oublierObjectif(db: SQLiteDatabase) {
  await db.runAsync("DELETE FROM reglages WHERE cle = 'objectif'");
}

// ---------- Profil (pour l'export) ----------

export type Profil = { prenom: string; age: number | null; taille: number | null };

export async function lireProfil(db: SQLiteDatabase): Promise<Profil> {
  return lireReglage<Profil>(db, 'profil', { prenom: 'Jos', age: null, taille: null });
}

export async function ecrireProfil(db: SQLiteDatabase, profil: Profil) {
  await ecrireReglage(db, 'profil', profil);
}
