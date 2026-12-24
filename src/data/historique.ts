import { SQLiteDatabase } from 'expo-sqlite';

import { ajouterJours, lundiDe } from '../domain/dates';
import { Serie } from '../domain/progression';

// kg et reps = la meilleure série de tous les temps
export type ExerciceConnu = { nom: string; fois: number; kg: number; reps: number };

// Tous les exercices déjà faits au moins une fois
export async function lireExercicesConnus(db: SQLiteDatabase): Promise<ExerciceConnu[]> {
  return db.getAllAsync<ExerciceConnu>(
    // Avec MAX(), SQLite prend kg et reps sur la ligne du maximum. Cadeau de SQLite, je prends.
    `SELECT exercices.nom AS nom, COUNT(DISTINCT exercices.id) AS fois,
            series.kg AS kg, series.reps AS reps, MAX(series.kg * series.reps) AS score
     FROM exercices
     JOIN seances ON seances.id = exercices.seance_id
     JOIN series ON series.exercice_id = exercices.id
     WHERE seances.finie = 1
     GROUP BY exercices.nom
     ORDER BY exercices.nom`
  );
}

export type ExoLourd = { nom: string; kg: number };

// Les trois exos où j'ai mis le plus de poids, même pour une seule rep moche
export async function lireLesPlusLourds(db: SQLiteDatabase): Promise<ExoLourd[]> {
  return db.getAllAsync<ExoLourd>(
    `SELECT exercices.nom AS nom, MAX(series.kg) AS kg
     FROM exercices
     JOIN seances ON seances.id = exercices.seance_id
     JOIN series ON series.exercice_id = exercices.id
     WHERE seances.finie = 1 AND series.kg > 0
     GROUP BY exercices.nom
     ORDER BY kg DESC
     LIMIT 3`
  );
}

export type PassageExercice = { id: number; date: string; commentaire: string; series: Serie[] };

// Toutes les fois où j'ai fait un exercice, de la plus ancienne à la plus récente
export async function lireHistoriqueExercice(
  db: SQLiteDatabase,
  nom: string
): Promise<PassageExercice[]> {
  const lignes = await db.getAllAsync<Omit<PassageExercice, 'series'>>(
    `SELECT exercices.id AS id, seances.date AS date, exercices.commentaire AS commentaire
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

export type TonnageSemaine = { lundi: string; kg: number };

// Les kilos soulevés chaque semaine, de la plus ancienne à celle-ci
export async function lireTonnages(
  db: SQLiteDatabase,
  date: string,
  semaines: number
): Promise<TonnageSemaine[]> {
  const celleCi = lundiDe(date);
  const debut = ajouterJours(celleCi, -7 * (semaines - 1));
  const jours = await db.getAllAsync<{ date: string; kg: number }>(
    `SELECT seances.date AS date, SUM(series.kg * series.reps) AS kg
     FROM series
     JOIN exercices ON exercices.id = series.exercice_id
     JOIN seances ON seances.id = exercices.seance_id
     WHERE seances.finie = 1 AND seances.date >= ?
     GROUP BY seances.date`,
    debut
  );

  return Array.from({ length: semaines }, (_, i) => {
    const lundi = ajouterJours(debut, 7 * i);
    const dedans = jours.filter((jour) => lundiDe(jour.date) === lundi);
    return { lundi, kg: dedans.reduce((total, jour) => total + jour.kg, 0) };
  });
}

export async function lireTonnageTotal(db: SQLiteDatabase): Promise<number> {
  const ligne = await db.getFirstAsync<{ kg: number | null }>(
    `SELECT SUM(series.kg * series.reps) AS kg
     FROM series
     JOIN exercices ON exercices.id = series.exercice_id
     JOIN seances ON seances.id = exercices.seance_id
     WHERE seances.finie = 1`
  );
  return ligne?.kg ?? 0;
}
