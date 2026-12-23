import { SQLiteDatabase } from 'expo-sqlite';

import { ajouterJours } from '../domain/dates';

// Un message à moi-même, fermé jusqu'à une certaine date.
// Je l'écris en pleine forme, je le lirai à plat. C'est tout l'intérêt.
export type Capsule = {
  id: number;
  creee: string;
  ouverture: string;
  texte: string;
  lue: number;
};

export function lireCapsules(db: SQLiteDatabase): Promise<Capsule[]> {
  return db.getAllAsync<Capsule>('SELECT * FROM capsules ORDER BY ouverture, id');
}

export async function scellerCapsule(
  db: SQLiteDatabase,
  date: string,
  jours: number,
  texte: string
) {
  await db.runAsync(
    'INSERT INTO capsules (creee, ouverture, texte) VALUES (?, ?, ?)',
    date,
    ajouterJours(date, jours),
    texte
  );
}

// Celle qui doit s'ouvrir aujourd'hui (ou qui attend depuis que j'ai arrêté d'ouvrir l'app)
export function trouverCapsuleAOuvrir(db: SQLiteDatabase, date: string): Promise<Capsule | null> {
  return db.getFirstAsync<Capsule>(
    'SELECT * FROM capsules WHERE lue = 0 AND ouverture <= ? ORDER BY ouverture, id LIMIT 1',
    date
  );
}

export async function rangerCapsule(db: SQLiteDatabase, id: number) {
  await db.runAsync('UPDATE capsules SET lue = 1 WHERE id = ?', id);
}

export type Depuis = {
  kgAvant: number | null;
  kgApres: number | null;
  seances: number;
  tonnage: number;
};

// Tout ce qui s'est passé entre le moment où je l'ai fermée et maintenant
export async function mesurerLeChemin(
  db: SQLiteDatabase,
  capsule: Capsule,
  date: string
): Promise<Depuis> {
  const peseeAu = async (jour: string) => {
    const mesure = await db.getFirstAsync<{ poids_kg: number }>(
      `SELECT poids_kg FROM mesures
       WHERE poids_kg IS NOT NULL AND date <= ? ORDER BY date DESC LIMIT 1`,
      jour
    );
    return mesure?.poids_kg ?? null;
  };
  const travail = await db.getFirstAsync<{ seances: number; tonnage: number }>(
    `SELECT COUNT(DISTINCT seances.id) AS seances,
            COALESCE(SUM(series.kg * series.reps), 0) AS tonnage
     FROM seances
     LEFT JOIN exercices ON exercices.seance_id = seances.id
     LEFT JOIN series ON series.exercice_id = exercices.id
     WHERE seances.finie = 1 AND seances.date > ? AND seances.date <= ?`,
    capsule.creee,
    date
  );

  return {
    kgAvant: await peseeAu(capsule.creee),
    kgApres: await peseeAu(date),
    seances: travail?.seances ?? 0,
    tonnage: travail?.tonnage ?? 0,
  };
}
