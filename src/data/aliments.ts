import { SQLiteDatabase } from 'expo-sqlite';

import { Aliment } from '../domain/bouffe';

// Les aliments que j'utilise le plus arrivent en premier
export async function lireAliments(db: SQLiteDatabase): Promise<Aliment[]> {
  return db.getAllAsync<Aliment>(
    `SELECT id, nom, quantite, unite, kcal, proteines, glucides, lipides
     FROM aliments
     WHERE supprime = 0
     ORDER BY (SELECT COUNT(*) FROM ingredients WHERE aliment_id = aliments.id) DESC, nom`
  );
}

// id à null = nouvel aliment
export async function enregistrerAliment(
  db: SQLiteDatabase,
  id: number | null,
  aliment: Omit<Aliment, 'id'>
) {
  const valeurs = [
    aliment.nom,
    aliment.quantite,
    aliment.unite,
    aliment.kcal,
    aliment.proteines,
    aliment.glucides,
    aliment.lipides,
  ];

  if (id === null) {
    await db.runAsync(
      `INSERT INTO aliments (nom, quantite, unite, kcal, proteines, glucides, lipides)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      ...valeurs
    );
  } else {
    await db.runAsync(
      `UPDATE aliments
       SET nom = ?, quantite = ?, unite = ?, kcal = ?, proteines = ?, glucides = ?, lipides = ?
       WHERE id = ?`,
      ...valeurs,
      id
    );
  }
}

// On le cache au lieu de l'effacer : un favori s'en sert peut-être encore
export async function supprimerAliment(db: SQLiteDatabase, id: number) {
  await db.runAsync('UPDATE aliments SET supprime = 1 WHERE id = ?', id);
}
