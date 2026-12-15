import { SQLiteDatabase } from 'expo-sqlite';

import { Serie } from '../domain/progression';

export type ExerciceConnu = { nom: string; fois: number };

// Tous les exercices déjà faits au moins une fois
export async function lireExercicesConnus(db: SQLiteDatabase): Promise<ExerciceConnu[]> {
  return db.getAllAsync<ExerciceConnu>(
    `SELECT exercices.nom AS nom, COUNT(*) AS fois
     FROM exercices
     JOIN seances ON seances.id = exercices.seance_id
     WHERE seances.finie = 1 AND exercices.saute = 0
     GROUP BY exercices.nom
     ORDER BY exercices.nom`
  );
}

export type PassageExercice = { id: number; date: string; series: Serie[] };

// Toutes les fois où j'ai fait un exercice, de la plus ancienne à la plus récente
export async function lireHistoriqueExercice(
  db: SQLiteDatabase,
  nom: string
): Promise<PassageExercice[]> {
  const lignes = await db.getAllAsync<{ id: number; date: string }>(
    `SELECT exercices.id AS id, seances.date AS date
     FROM exercices
     JOIN seances ON seances.id = exercices.seance_id
     WHERE exercices.nom = ? AND seances.finie = 1 AND exercices.saute = 0
     ORDER BY seances.date, exercices.id`,
    nom
  );

  const passages: PassageExercice[] = [];
  for (const ligne of lignes) {
    const series = await db.getAllAsync<Serie>(
      'SELECT kg, reps FROM series WHERE exercice_id = ? ORDER BY numero',
      ligne.id
    );
    passages.push({ ...ligne, series });
  }
  return passages;
}

export type SeanceResumee = {
  id: number;
  date: string;
  nom: string;
  ressenti: string;
  douleur: number;
  douleur_zone: string;
  douleur_note: string;
  series: number;
};

export async function lireDernieresSeances(
  db: SQLiteDatabase,
  combien: number
): Promise<SeanceResumee[]> {
  return db.getAllAsync<SeanceResumee>(
    `SELECT seances.*,
       (SELECT COUNT(*) FROM series
        JOIN exercices ON exercices.id = series.exercice_id
        WHERE exercices.seance_id = seances.id) AS series
     FROM seances
     WHERE finie = 1
     ORDER BY date DESC, id DESC
     LIMIT ?`,
    combien
  );
}
