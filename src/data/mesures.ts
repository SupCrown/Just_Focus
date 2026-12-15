import { SQLiteDatabase } from 'expo-sqlite';

export type Mesure = {
  date: string;
  poids_kg: number | null;
  tour_de_taille_cm: number | null;
};

export async function lireMesures(
  db: SQLiteDatabase,
  du: string,
  au: string
): Promise<Mesure[]> {
  return db.getAllAsync<Mesure>(
    'SELECT * FROM mesures WHERE date BETWEEN ? AND ? ORDER BY date',
    du,
    au
  );
}

// Une seule mesure par jour. Se peser 4 fois jusqu'à avoir un chiffre sympa, ça ne marche pas ici.
export async function enregistrerMesure(db: SQLiteDatabase, mesure: Mesure) {
  await db.runAsync(
    'INSERT OR REPLACE INTO mesures (date, poids_kg, tour_de_taille_cm) VALUES (?, ?, ?)',
    mesure.date,
    mesure.poids_kg,
    mesure.tour_de_taille_cm
  );
}
