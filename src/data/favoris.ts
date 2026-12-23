import { SQLiteDatabase } from 'expo-sqlite';

import { Aliment, Ingredient, servir } from '../domain/bouffe';
import { enregistrerAliment } from './aliments';

export type Favori = { id: number; nom: string; ingredients: Ingredient[] };

// Un favori ne garde que les quantités. Les calories sont recalculées à chaque fois,
// donc si je corrige un aliment avec la vraie étiquette, tous mes favoris suivent.
export async function lireFavoris(db: SQLiteDatabase): Promise<Favori[]> {
  const lignes = await db.getAllAsync<{ id: number; nom: string }>(
    'SELECT id, nom FROM favoris ORDER BY nom'
  );

  const favoris: Favori[] = [];
  for (const ligne of lignes) {
    const contenu = await db.getAllAsync<Aliment & { portion: number }>(
      `SELECT aliments.*, favoris_ingredients.quantite AS portion
       FROM favoris_ingredients
       JOIN aliments ON aliments.id = favoris_ingredients.aliment_id
       WHERE favori_id = ?
       ORDER BY favoris_ingredients.id`,
      ligne.id
    );
    favoris.push({ ...ligne, ingredients: contenu.map((a) => servir(a, a.portion)) });
  }
  return favoris;
}

// Même nom = on remplace l'ancien
export async function enregistrerFavori(
  db: SQLiteDatabase,
  nom: string,
  ingredients: Ingredient[]
) {
  const ancien = await db.getFirstAsync<{ id: number }>('SELECT id FROM favoris WHERE nom = ?', nom);
  if (ancien) await supprimerFavori(db, ancien.id);

  await db.withTransactionAsync(async () => {
    const { lastInsertRowId } = await db.runAsync('INSERT INTO favoris (nom) VALUES (?)', nom);
    for (const ing of ingredients) {
      // Un ajout rapide n'est pas dans la liste : il y entre par la petite porte
      const { nom: plat, quantite, unite, kcal, proteines } = ing;
      const alimentId =
        ing.aliment_id ??
        (await enregistrerAliment(db, null, {
          nom: plat,
          quantite,
          unite,
          kcal,
          proteines,
          glucides: null,
          lipides: null,
        }));

      await db.runAsync(
        'INSERT INTO favoris_ingredients (favori_id, aliment_id, quantite) VALUES (?, ?, ?)',
        lastInsertRowId,
        alimentId,
        ing.quantite
      );
    }
  });
}

export async function supprimerFavori(db: SQLiteDatabase, id: number) {
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM favoris_ingredients WHERE favori_id = ?', id);
    await db.runAsync('DELETE FROM favoris WHERE id = ?', id);
  });
}
