import { SQLiteDatabase } from 'expo-sqlite';

import { Bilan, Ingredient, TypeDeRepas } from '../domain/bouffe';

// id à null = repas pas encore enregistré
export type Repas = {
  id: number | null;
  date: string;
  type: TypeDeRepas;
  ingredients: Ingredient[];
};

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

// Les repas entre deux dates (incluses). Pour un seul jour : deux fois la même date.
export async function lireRepas(db: SQLiteDatabase, du: string, au: string): Promise<Repas[]> {
  const lignes = await db.getAllAsync<{ id: number; date: string; type: TypeDeRepas }>(
    'SELECT id, date, type FROM repas WHERE date BETWEEN ? AND ? AND valide = 1 ORDER BY date, id',
    du,
    au
  );

  const repas: Repas[] = [];
  for (const ligne of lignes) {
    const ingredients = await db.getAllAsync<Ingredient>(
      `SELECT aliment_id, nom, quantite, unite, kcal, proteines
       FROM ingredients WHERE repas_id = ? ORDER BY id`,
      ligne.id
    );
    repas.push({ ...ligne, ingredients });
  }
  return repas;
}

export async function enregistrerRepas(db: SQLiteDatabase, repas: Repas) {
  await db.withTransactionAsync(async () => {
    let id = repas.id;

    if (id === null) {
      const resultat = await db.runAsync(
        'INSERT INTO repas (date, type, valide) VALUES (?, ?, 1)',
        repas.date,
        repas.type
      );
      id = resultat.lastInsertRowId;
    } else {
      // Modifier un repas = vider l'assiette et tout remettre. Moins élégant, mais zéro bug.
      await db.runAsync('UPDATE repas SET type = ? WHERE id = ?', repas.type, id);
      await db.runAsync('DELETE FROM ingredients WHERE repas_id = ?', id);
    }

    for (const ing of repas.ingredients) {
      await db.runAsync(
        `INSERT INTO ingredients (repas_id, aliment_id, nom, quantite, unite, kcal, proteines)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        id,
        ing.aliment_id,
        ing.nom,
        ing.quantite,
        ing.unite,
        ing.kcal,
        ing.proteines
      );
    }
  });
}

export async function supprimerRepas(db: SQLiteDatabase, id: number) {
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM ingredients WHERE repas_id = ?', id);
    await db.runAsync('DELETE FROM repas WHERE id = ?', id);
  });
}
