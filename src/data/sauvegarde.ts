import { SQLiteDatabase } from 'expo-sqlite';

import { aujourdhui } from '../domain/dates';
import { ecrireReglage } from './reglages';
import { remettreLOrEnJeu } from './succes';

// Toutes les tables. Si j'en ajoute une un jour et que je l'oublie ici,
// je m'en rendrai compte le jour où je casserai mon téléphone. Donc : NE PAS OUBLIER.
// L'ordre compte : une table vient toujours après celles dont elle a besoin.
const TABLES = [
  'plans',
  'seances',
  'exercices',
  'series',
  'aliments',
  'repas',
  'ingredients',
  'favoris',
  'favoris_ingredients',
  'journees',
  'mesures',
  'reglages',
];

// Ajoutées après la version 1.1 : une vieille sauvegarde ne les a pas, et ce n'est pas grave
const TABLES_RECENTES = [
  'messages',
  'badges',
  'quetes',
  'discussion',
  'capsules',
  'excuses',
  'bingos',
  'sante',
];

const TOUTES_LES_TABLES = [...TABLES, ...TABLES_RECENTES];

type Ligne = Record<string, string | number | null>;

export type Sauvegarde = {
  type: 'sauvegarde';
  version: number;
  date: string;
  tables: Record<string, Ligne[]>;
};

async function lireVersion(db: SQLiteDatabase): Promise<number> {
  const ligne = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  return ligne?.user_version ?? 0;
}

// Copie absolument tout dans un seul objet
export async function toutSauvegarder(db: SQLiteDatabase): Promise<Sauvegarde> {
  const tables: Record<string, Ligne[]> = {};
  for (const table of TOUTES_LES_TABLES) {
    tables[table] = await db.getAllAsync<Ligne>(`SELECT * FROM ${table}`);
  }
  return { type: 'sauvegarde', version: await lireVersion(db), date: aujourdhui(), tables };
}

// Vérifie que le fichier est bien une sauvegarde de cette app
export async function lireSauvegarde(db: SQLiteDatabase, texte: string): Promise<Sauvegarde> {
  let contenu: Partial<Sauvegarde> | null = null;
  try {
    contenu = JSON.parse(texte);
  } catch {
    // On laisse null, le message juste en dessous suffit
  }

  const toutEstLa =
    contenu?.type === 'sauvegarde' &&
    typeof contenu.version === 'number' &&
    TABLES.every((table) => Array.isArray(contenu.tables?.[table]));

  if (!toutEstLa) {
    throw new Error("Ce fichier n'est pas une sauvegarde de Just Focus, ou il est abîmé.");
  }
  if (contenu!.version! > (await lireVersion(db))) {
    throw new Error("Cette sauvegarde vient d'une version plus récente. Mets l'app à jour d'abord.");
  }
  return contenu as Sauvegarde;
}

// Vide tout et remet la sauvegarde à la place.
// Si quoi que ce soit plante, la transaction annule tout et rien n'est perdu.
export async function toutRestaurer(db: SQLiteDatabase, sauvegarde: Sauvegarde) {
  await db.withTransactionAsync(async () => {
    // On vide à l'envers : les séries avant les exercices, les exercices avant les séances...
    // Sinon SQLite râle, et il a raison.
    for (const table of TOUTES_LES_TABLES.slice().reverse()) {
      await db.runAsync(`DELETE FROM ${table}`);
    }

    for (const table of TOUTES_LES_TABLES) {
      const infos = await db.getAllAsync<{ name: string }>(`PRAGMA table_info(${table})`);
      const colonnesConnues = infos.map((c) => c.name);

      for (const ligne of sauvegarde.tables[table] ?? []) {
        // REPLACE : la montre a pu écrire une ligne pendant qu'on restaurait. Elle ne s'arrête jamais.
        // On ne garde que les colonnes qui existent vraiment : le fichier vient de dehors
        const colonnes = Object.keys(ligne).filter((c) => colonnesConnues.includes(c));
        const trous = colonnes.map(() => '?').join(', ');
        await db.runAsync(
          `INSERT OR REPLACE INTO ${table} (${colonnes.join(', ')}) VALUES (${trous})`,
          ...colonnes.map((c) => ligne[c])
        );
      }
    }

    // Les badges d'avant la version 14 ont été gagnés avec les anciennes règles, bien trop gentilles
    if (sauvegarde.version < 14) await remettreLOrEnJeu(db);

    // Pour la montre : les chiffres d'avant viennent peut-être d'un autre téléphone (voir sante.ts)
    await ecrireReglage(db, 'sante-restauree', aujourdhui());
  });
}
