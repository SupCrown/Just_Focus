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

// Un check-in, c'est moi qui le remplis. Le sommeil écrit tout seul par la montre ne compte pas.
export const CHECK_IN_FAIT = `(
  energie IS NOT NULL OR moral IS NOT NULL OR note != '' OR (
    sommeil_h IS NOT NULL AND NOT EXISTS (
      SELECT 1 FROM sante
      WHERE sante.date = journees.date AND cle = 'sommeil' AND valeur = sommeil_h
    )
  )
)`;

// Le petit bilan du soir
export type CheckIn = {
  sommeil_h: number | null;
  energie: number | null;
  moral: number | null;
  note: string;
};

export async function lireCheckIn(db: SQLiteDatabase, date: string): Promise<CheckIn> {
  const ligne = await db.getFirstAsync<CheckIn>(
    'SELECT sommeil_h, energie, moral, note FROM journees WHERE date = ?',
    date
  );
  return ligne ?? { sommeil_h: null, energie: null, moral: null, note: '' };
}

// Les dates où le check-in est fait
export async function lireDatesDesCheckIns(
  db: SQLiteDatabase,
  du: string,
  au: string
): Promise<string[]> {
  const lignes = await db.getAllAsync<{ date: string }>(
    `SELECT date FROM journees
     WHERE date BETWEEN ? AND ? AND ${CHECK_IN_FAIT}`,
    du,
    au
  );
  return lignes.map((l) => l.date);
}

// Sauf si je n'avais pas encore l'app ce jour-là. On ne juge pas les gens sur leur vie d'avant.
export async function checkInOublie(db: SQLiteDatabase, date: string): Promise<boolean> {
  const dejaLa = await db.getFirstAsync<{ date: string }>(
    `SELECT date FROM journees
     WHERE date < ? AND (gourdes > 0 OR creatine = 1 OR ${CHECK_IN_FAIT})
     LIMIT 1`,
    date
  );
  return dejaLa !== null && (await lireDatesDesCheckIns(db, date, date)).length === 0;
}

export async function enregistrerCheckIn(db: SQLiteDatabase, date: string, checkIn: CheckIn) {
  await db.runAsync(
    `INSERT INTO journees (date, sommeil_h, energie, moral, note) VALUES (?, ?, ?, ?, ?)
     ON CONFLICT (date) DO UPDATE SET
       sommeil_h = excluded.sommeil_h,
       energie = excluded.energie,
       moral = excluded.moral,
       note = excluded.note`,
    date,
    checkIn.sommeil_h,
    checkIn.energie,
    checkIn.moral,
    checkIn.note
  );
}

export type JourneeComplete = Journee & CheckIn & { date: string; check_in: number };

export async function lireJournees(
  db: SQLiteDatabase,
  du: string,
  au: string
): Promise<JourneeComplete[]> {
  return db.getAllAsync<JourneeComplete>(
    `SELECT *, ${CHECK_IN_FAIT} AS check_in FROM journees
     WHERE date BETWEEN ? AND ? ORDER BY date`,
    du,
    au
  );
}
