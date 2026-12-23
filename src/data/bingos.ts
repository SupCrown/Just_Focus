import { SQLiteDatabase } from 'expo-sqlite';

import { CaseDeBingo, tirerLaGrille, trouverLesLignes } from '../domain/bingo';
import { ajouterJours, lundiDe } from '../domain/dates';
import { lireJours } from './jours';
import { trouverPlan } from './plans';
import { lireObjectif } from './reglages';

// La grille de la semaine où tombe cette date. On note le meilleur score au passage.
export async function lireBingo(db: SQLiteDatabase, date: string): Promise<CaseDeBingo[]> {
  const lundi = lundiDe(date);
  const plan = await trouverPlan(db, date);
  const objectif = plan ? await lireObjectif(db, plan) : { kcal: 0, proteines: 0 };
  const grille = tirerLaGrille(await lireJours(db, lundi, ajouterJours(lundi, 6)), objectif);

  // MAX : si je corrige une journée et que je perds une ligne, je garde mon bingo. C'est MON app.
  await db.runAsync(
    `INSERT INTO bingos (semaine, lignes, cases) VALUES (?, ?, ?)
     ON CONFLICT (semaine) DO UPDATE SET
       lignes = MAX(lignes, excluded.lignes),
       cases = MAX(cases, excluded.cases)`,
    lundi,
    trouverLesLignes(grille).length,
    grille.filter((c) => c.gagnee).length
  );
  return grille;
}
