import { SQLiteDatabase } from 'expo-sqlite';

import { aujourdhui } from '../domain/dates';
import { JourPrevu } from '../domain/formats';
import { estUnRecord, Serie } from '../domain/progression';

export type SerieFaite = Serie & { numero: number; record: number };

// SQLite ne connaît pas vrai/faux, donc c'est 0 ou 1
export type ExerciceDeSeance = {
  id: number;
  nom: string;
  series_visees: number;
  reps_visees: string;
  kg_vises: number | null;
  repos_s: number;
  reserve: string;
  echec_permis: number;
  consigne: string;
  commentaire: string;
  series: SerieFaite[];
};

export type FinDeSeance = {
  ressenti: string;
  douleur: number;
  douleur_zone: string;
  douleur_note: string;
};

export type Seance = FinDeSeance & {
  id: number;
  date: string;
  nom: string;
  debut: number | null;
  fin: number | null;
  allegee: number;
  exercices: ExerciceDeSeance[];
};

// ---------- Lire ----------

export async function lireSeance(db: SQLiteDatabase, id: number): Promise<Seance | null> {
  const seance = await db.getFirstAsync<Omit<Seance, 'exercices'>>(
    'SELECT * FROM seances WHERE id = ?',
    id
  );
  if (!seance) return null;

  const exercices = await db.getAllAsync<Omit<ExerciceDeSeance, 'series'>>(
    'SELECT * FROM exercices WHERE seance_id = ? ORDER BY ordre',
    id
  );

  const complets: ExerciceDeSeance[] = [];
  for (const exo of exercices) {
    const series = await db.getAllAsync<SerieFaite>(
      'SELECT numero, kg, reps, record FROM series WHERE exercice_id = ? ORDER BY numero',
      exo.id
    );
    complets.push({ ...exo, series });
  }

  return { ...seance, exercices: complets };
}

export async function trouverSeanceEnCours(db: SQLiteDatabase): Promise<Seance | null> {
  const ligne = await db.getFirstAsync<{ id: number }>(
    'SELECT id FROM seances WHERE finie = 0 ORDER BY id DESC LIMIT 1'
  );
  return ligne ? lireSeance(db, ligne.id) : null;
}

export async function trouverSeanceFinie(db: SQLiteDatabase, date: string): Promise<Seance | null> {
  const ligne = await db.getFirstAsync<{ id: number }>(
    'SELECT id FROM seances WHERE finie = 1 AND date = ? ORDER BY id DESC LIMIT 1',
    date
  );
  return ligne ? lireSeance(db, ligne.id) : null;
}

export async function lireSeancesFinies(
  db: SQLiteDatabase,
  du: string,
  au: string
): Promise<Seance[]> {
  const lignes = await db.getAllAsync<{ id: number }>(
    'SELECT id FROM seances WHERE finie = 1 AND date BETWEEN ? AND ? ORDER BY date, id',
    du,
    au
  );

  const seances: Seance[] = [];
  for (const { id } of lignes) {
    const seance = await lireSeance(db, id);
    if (seance) seances.push(seance);
  }
  return seances;
}

// La même séance, la fois d'avant. C'est elle, le fantôme.
// On trie par date et pas par id : une séance notée en retard a un grand id et une vieille date.
export async function trouverFantome(db: SQLiteDatabase, seance: Seance): Promise<Seance | null> {
  // Un jour sans, on ne se bat contre personne
  if (seance.allegee) return null;

  const ligne = await db.getFirstAsync<{ id: number }>(
    `SELECT id FROM seances
     WHERE finie = 1 AND allegee = 0 AND nom = ? AND (date, id) < (?, ?)
     ORDER BY date DESC, id DESC LIMIT 1`,
    seance.nom,
    seance.date,
    seance.id
  );
  return ligne ? lireSeance(db, ligne.id) : null;
}

// La zone douloureuse de la séance d'avant, ou null si tout allait bien
export async function trouverDouleurPrecedente(
  db: SQLiteDatabase,
  seanceId: number
): Promise<string | null> {
  const avant = await db.getFirstAsync<{ douleur: number; douleur_zone: string }>(
    `SELECT douleur, douleur_zone FROM seances
     WHERE finie = 1 AND (date, id) < (SELECT date, id FROM seances WHERE id = ?)
     ORDER BY date DESC, id DESC LIMIT 1`,
    seanceId
  );
  return avant?.douleur ? avant.douleur_zone : null;
}

// Celle de la toute dernière séance, ou null
export async function trouverDerniereDouleur(db: SQLiteDatabase): Promise<string | null> {
  const derniere = await db.getFirstAsync<{ douleur: number; douleur_zone: string }>(
    `SELECT douleur, douleur_zone FROM seances
     WHERE finie = 1 ORDER BY date DESC, id DESC LIMIT 1`
  );
  return derniere?.douleur ? derniere.douleur_zone : null;
}

// ---------- Pendant la séance ----------

export async function commencerSeance(
  db: SQLiteDatabase,
  date: string,
  jour: JourPrevu,
  allegee = false
) {
  // Une seule séance à la fois. Je suis motivé, mais pas à ce point.
  if (await trouverSeanceEnCours(db)) return;

  await db.withTransactionAsync(async () => {
    const { lastInsertRowId: seanceId } = await db.runAsync(
      'INSERT INTO seances (date, nom, debut, allegee) VALUES (?, ?, ?, ?)',
      date,
      jour.session,
      // Une séance rattrapée après coup n'a pas d'heure de début, je ne vais pas l'inventer
      date === aujourdhui() ? Date.now() : null,
      allegee ? 1 : 0
    );

    for (const [ordre, exo] of jour.exercises.entries()) {
      await db.runAsync(
        `INSERT INTO exercices
          (seance_id, ordre, nom, series_visees, reps_visees, kg_vises,
           repos_s, reserve, echec_permis, consigne)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        seanceId,
        ordre,
        exo.name,
        exo.sets,
        exo.reps,
        exo.kg,
        exo.restSec,
        exo.rir,
        exo.allowFailureLastSet ? 1 : 0,
        exo.note
      );
    }
  });
}

// Enregistre (ou corrige) une série. Répond true si c'est un record.
export async function enregistrerSerie(
  db: SQLiteDatabase,
  exo: ExerciceDeSeance,
  serie: Serie & { numero: number }
): Promise<boolean> {
  // Le meilleur score d'avant, sans compter la série qu'on est en train de corriger.
  // "autres_seances" = combien de séries viennent d'un autre jour.
  // Et rien d'après cette séance : quand je corrige lundi, jeudi n'a pas encore eu lieu.
  const avant = await db.getFirstAsync<{ meilleur: number; autres_seances: number }>(
    `SELECT MAX(series.kg * series.reps) AS meilleur,
            COUNT(CASE WHEN exercices.id != ? THEN 1 END) AS autres_seances
     FROM series
     JOIN exercices ON exercices.id = series.exercice_id
     JOIN seances ON seances.id = exercices.seance_id
     WHERE exercices.nom = ?
       AND NOT (series.exercice_id = ? AND series.numero = ?)
       AND seances.date <= (
         SELECT la_mienne.date FROM seances AS la_mienne
         JOIN exercices AS le_mien ON le_mien.seance_id = la_mienne.id
         WHERE le_mien.id = ?
       )`,
    exo.id,
    exo.nom,
    exo.id,
    serie.numero,
    exo.id
  );

  // Sans autre séance pour comparer, pas de record : battre ma série d'il y a 2 minutes, ça compte pas
  const record = estUnRecord(serie, avant && avant.autres_seances > 0 ? avant.meilleur : null);

  await db.runAsync(
    `INSERT INTO series (exercice_id, numero, kg, reps, record) VALUES (?, ?, ?, ?, ?)
     ON CONFLICT (exercice_id, numero) DO UPDATE SET
       kg = excluded.kg, reps = excluded.reps, record = excluded.record`,
    exo.id,
    serie.numero,
    serie.kg,
    serie.reps,
    record ? 1 : 0
  );

  return record;
}

// Le petit mot sur l'exo : "siège cran 4", "prise large", "plus jamais"
export async function commenterExercice(db: SQLiteDatabase, exoId: number, commentaire: string) {
  await db.runAsync('UPDATE exercices SET commentaire = ? WHERE id = ?', commentaire, exoId);
}

// Le dernier mot laissé sur cet exo dans une séance d'avant
export async function trouverDernierCommentaire(
  db: SQLiteDatabase,
  nomExo: string,
  seanceId: number
): Promise<string> {
  const ligne = await db.getFirstAsync<{ commentaire: string }>(
    `SELECT exercices.commentaire AS commentaire
     FROM exercices
     JOIN seances ON seances.id = exercices.seance_id
     WHERE exercices.nom = ? AND exercices.commentaire != ''
       AND (seances.date, seances.id) < (SELECT date, id FROM seances WHERE id = ?)
     ORDER BY seances.date DESC, exercices.id DESC LIMIT 1`,
    nomExo,
    seanceId
  );
  return ligne?.commentaire ?? '';
}

// Machine occupée par quelqu'un qui regarde son téléphone : l'exo part à la fin de la liste
export async function repousserExercice(db: SQLiteDatabase, seanceId: number, exoId: number) {
  await db.runAsync(
    `UPDATE exercices
     SET ordre = (SELECT MAX(ordre) + 1 FROM exercices WHERE seance_id = ?)
     WHERE id = ?`,
    seanceId,
    exoId
  );
}

// Change un exercice pour un autre. Si des séries sont déjà faites, elles restent
// sur l'ancien et le nouveau récupère seulement ce qui manque. Pas de séries perdues.
export async function remplacerExercice(
  db: SQLiteDatabase,
  seanceId: number,
  exo: ExerciceDeSeance,
  nouveauNom: string,
  kg: number | null
) {
  const faites = exo.series.length;

  if (faites === 0) {
    await db.runAsync(
      "UPDATE exercices SET nom = ?, kg_vises = ?, consigne = '', commentaire = '' WHERE id = ?",
      nouveauNom,
      kg,
      exo.id
    );
    return;
  }

  await db.withTransactionAsync(async () => {
    await db.runAsync('UPDATE exercices SET series_visees = ? WHERE id = ?', faites, exo.id);
    await db.runAsync(
      `INSERT INTO exercices
        (seance_id, ordre, nom, series_visees, reps_visees, kg_vises, repos_s, reserve, echec_permis)
       SELECT seance_id, ordre + 0.5, ?, ?, reps_visees, ?, repos_s, reserve, echec_permis
       FROM exercices WHERE id = ?`,
      nouveauNom,
      exo.series_visees - faites,
      kg,
      exo.id
    );
  });
}

// ---------- Finir ----------

// COALESCE : une séance corrigée après coup garde sa vraie heure de fin
export async function terminerSeance(db: SQLiteDatabase, seanceId: number, fin: FinDeSeance) {
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `UPDATE seances
       SET finie = 1, fin = COALESCE(fin, ?), ressenti = ?, douleur = ?, douleur_zone = ?, douleur_note = ?
       WHERE id = ?`,
      Date.now(),
      fin.ressenti,
      fin.douleur,
      fin.douleur_zone,
      fin.douleur_note,
      seanceId
    );

    // Aucune série = exercice sauté. Ça sera écrit dans l'export, impossible de tricher.
    await db.runAsync(
      `UPDATE exercices
       SET saute = NOT EXISTS (SELECT 1 FROM series WHERE series.exercice_id = exercices.id)
       WHERE seance_id = ?`,
      seanceId
    );
  });
}

const COUP_DE_COUDE = 10 * 60_000; // 10 minutes

// Pour quand j'appuie sur "Terminer" avec le coude, ou pour corriger une vieille séance.
// Finie il y a 2 minutes = le coude : la séance continue, donc on oublie l'heure de fin.
export async function rouvrirSeance(db: SQLiteDatabase, seanceId: number) {
  await db.runAsync(
    'UPDATE seances SET finie = 0, fin = CASE WHEN fin > ? THEN NULL ELSE fin END WHERE id = ?',
    Date.now() - COUP_DE_COUDE,
    seanceId
  );
}

export async function supprimerSeance(db: SQLiteDatabase, seanceId: number) {
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      'DELETE FROM series WHERE exercice_id IN (SELECT id FROM exercices WHERE seance_id = ?)',
      seanceId
    );
    await db.runAsync('DELETE FROM exercices WHERE seance_id = ?', seanceId);
    await db.runAsync('DELETE FROM seances WHERE id = ?', seanceId);
  });
}

// ---------- Pour le bandeau de la semaine ----------

// Les dates des séances faites, sans doublon
export async function lireDatesDesSeances(db: SQLiteDatabase): Promise<string[]> {
  const lignes = await db.getAllAsync<{ date: string }>(
    'SELECT DISTINCT date FROM seances WHERE finie = 1 ORDER BY date'
  );
  return lignes.map((l) => l.date);
}
