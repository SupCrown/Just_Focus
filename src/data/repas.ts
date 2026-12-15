import { SQLiteDatabase } from 'expo-sqlite';

export type Bilan = { kcal: number; proteines: number };

// Tout ce qui a été mangé (et avoué) dans la journée
export async function lireBilanDuJour(db: SQLiteDatabase, date: string): Promise<Bilan> {
  const total = await db.getFirstAsync<Bilan>(
    `SELECT COALESCE(SUM(ingredients.kcal), 0) AS kcal,
            COALESCE(SUM(ingredients.proteines), 0) AS proteines
     FROM ingredients
     JOIN repas ON repas.id = ingredients.repas_id
     WHERE repas.date = ? AND repas.valide = 1`,
    date
  );
  return total ?? { kcal: 0, proteines: 0 };
}
