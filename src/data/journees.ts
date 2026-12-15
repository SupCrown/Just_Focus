import { SQLiteDatabase } from 'expo-sqlite';

// Les petits suivis du jour. null = pas encore rempli.
export type Journee = {
  creatine: number;
  gourdes: number;
  gainage: number;
  pas: number | null;
  cardio_min: number | null;
};

export const JOURNEE_VIDE: Journee = {
  creatine: 0,
  gourdes: 0,
  gainage: 0,
  pas: null,
  cardio_min: null,
};

export async function lireJournee(db: SQLiteDatabase, date: string): Promise<Journee> {
  const ligne = await db.getFirstAsync<Journee>(
    'SELECT creatine, gourdes, gainage, pas, cardio_min FROM journees WHERE date = ?',
    date
  );
  return ligne ?? JOURNEE_VIDE;
}

// Change une seule case de la journée, et crée la ligne si elle n'existe pas encore
export async function modifierJournee(
  db: SQLiteDatabase,
  date: string,
  champ: keyof Journee,
  valeur: number | null
) {
  // "champ" vient toujours du code, jamais de ce que je tape : pas d'injection SQL ici
  await db.runAsync(
    `INSERT INTO journees (date, ${champ}) VALUES (?, ?)
     ON CONFLICT (date) DO UPDATE SET ${champ} = excluded.${champ}`,
    date,
    valeur
  );
}
