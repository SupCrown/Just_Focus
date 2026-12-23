import { SQLiteDatabase } from 'expo-sqlite';

import { Motif } from '../domain/tribunal';

// Une excuse par jour maximum. Au-delà ce n'est plus une excuse, c'est un roman.

export async function lireExcuse(db: SQLiteDatabase, date: string): Promise<Motif | null> {
  const ligne = await db.getFirstAsync<{ motif: Motif }>(
    'SELECT motif FROM excuses WHERE date = ?',
    date
  );
  return ligne?.motif ?? null;
}

export async function plaider(db: SQLiteDatabase, date: string, motif: Motif) {
  await db.runAsync('INSERT OR REPLACE INTO excuses (date, motif) VALUES (?, ?)', date, motif);
}

export async function retirerExcuse(db: SQLiteDatabase, date: string) {
  await db.runAsync('DELETE FROM excuses WHERE date = ?', date);
}

// Combien de fois j'ai utilisé cette excuse, jusqu'à cette date
export async function compterExcuse(
  db: SQLiteDatabase,
  motif: Motif,
  date: string
): Promise<number> {
  const ligne = await db.getFirstAsync<{ n: number }>(
    'SELECT COUNT(*) AS n FROM excuses WHERE motif = ? AND date <= ?',
    motif,
    date
  );
  return ligne?.n ?? 0;
}

export type Casier = { motif: Motif; n: number }[];

export function lireLeCasier(db: SQLiteDatabase): Promise<Casier> {
  return db.getAllAsync<{ motif: Motif; n: number }>(
    'SELECT motif, COUNT(*) AS n FROM excuses GROUP BY motif ORDER BY n DESC, motif'
  );
}
