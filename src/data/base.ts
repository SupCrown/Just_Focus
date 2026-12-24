import { SQLiteDatabase } from 'expo-sqlite';

import { lirePlan } from '../domain/lirePlan';
import { ALIMENTS_DE_DEPART } from './alimentsDeDepart';
import planDeDepart from './planDeDepart.json';
import { enregistrerPlan } from './plans';
import { remettreLOrEnJeu } from './succes';

export const NOM_DE_LA_BASE = 'just_focus.db';

// Lancé à chaque ouverture de l'app.
// user_version est un numéro gardé par SQLite : 0 = base toute neuve.
// Pour changer les tables plus tard : ajouter un "if (version < 15)" en dessous,
// et surtout NE PAS toucher aux anciennes versions, sinon adieu mes records au squat.
export async function preparerBase(db: SQLiteDatabase) {
  const ligne = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const version = ligne?.user_version ?? 0;

  if (version < 1) {
    // Tout passe ou rien ne passe : pas de base à moitié construite
    await db.withTransactionAsync(async () => {
      await db.execAsync(TABLES_VERSION_1);
      await enregistrerPlan(db, lirePlan(planDeDepart));
      await db.execAsync('PRAGMA user_version = 1');
    });
  }

  if (version < 2) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(AJOUTS_VERSION_2);
      await db.execAsync('PRAGMA user_version = 2');
    });
  }

  if (version < 3) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(AJOUTS_VERSION_3);
      for (const aliment of ALIMENTS_DE_DEPART) {
        await db.runAsync(
          'INSERT INTO aliments (nom, quantite, unite, kcal, proteines) VALUES (?, ?, ?, ?, ?)',
          ...aliment
        );
      }
      await db.execAsync('PRAGMA user_version = 3');
    });
  }

  if (version < 4) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(AJOUTS_VERSION_4);
      await db.execAsync('PRAGMA user_version = 4');
    });
  }

  if (version < 5) {
    await db.withTransactionAsync(async () => {
      await db.execAsync("ALTER TABLE exercices ADD COLUMN commentaire TEXT NOT NULL DEFAULT ''");
      await db.execAsync('PRAGMA user_version = 5');
    });
  }

  if (version < 6) {
    await db.withTransactionAsync(async () => {
      // Base toute neuve : on retire mon programme, chacun choisira le sien au premier lancement.
      // Si l'app était déjà installée, on ne touche surtout à rien.
      if (version === 0) await db.execAsync('DELETE FROM plans');
      await db.execAsync('PRAGMA user_version = 6');
    });
  }

  if (version < 7) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(AJOUTS_VERSION_7);
      await db.execAsync('PRAGMA user_version = 7');
    });
  }

  if (version < 8) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(AJOUTS_VERSION_8);
      await db.execAsync('PRAGMA user_version = 8');
    });
  }

  if (version < 9) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(AJOUTS_VERSION_9);
      await db.execAsync('PRAGMA user_version = 9');
    });
  }

  if (version < 10) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(AJOUTS_VERSION_10);
      await db.execAsync('PRAGMA user_version = 10');
    });
  }

  if (version < 11) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(AJOUTS_VERSION_11);
      await db.execAsync('PRAGMA user_version = 11');
    });
  }

  if (version < 12) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(AJOUTS_VERSION_12);
      await db.execAsync('PRAGMA user_version = 12');
    });
  }

  if (version < 13) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(AJOUTS_VERSION_13);
      await db.execAsync('PRAGMA user_version = 13');
    });
  }

  if (version < 14) {
    await db.withTransactionAsync(async () => {
      await remettreLOrEnJeu(db);
      await db.execAsync('PRAGMA user_version = 14');
    });
  }
}

const TABLES_VERSION_1 = `
  -- Les programmes. On garde le fichier entier, et on n'efface jamais les anciens.
  CREATE TABLE plans (
    id INTEGER PRIMARY KEY,
    semaine TEXT NOT NULL,
    contenu TEXT NOT NULL,
    ajoute_le TEXT NOT NULL
  );

  -- La salle : une séance contient des exercices, un exercice contient des séries
  CREATE TABLE seances (
    id INTEGER PRIMARY KEY,
    date TEXT NOT NULL,
    nom TEXT NOT NULL,
    finie INTEGER NOT NULL DEFAULT 0,
    ressenti TEXT NOT NULL DEFAULT '',
    douleur INTEGER NOT NULL DEFAULT 0,
    douleur_zone TEXT NOT NULL DEFAULT '',
    douleur_note TEXT NOT NULL DEFAULT ''
  );

  CREATE TABLE exercices (
    id INTEGER PRIMARY KEY,
    seance_id INTEGER NOT NULL REFERENCES seances (id),
    ordre INTEGER NOT NULL,
    nom TEXT NOT NULL,
    series_visees INTEGER NOT NULL,
    reps_visees TEXT NOT NULL,
    kg_vises REAL,
    saute INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE series (
    id INTEGER PRIMARY KEY,
    exercice_id INTEGER NOT NULL REFERENCES exercices (id),
    numero INTEGER NOT NULL,
    kg REAL NOT NULL,
    reps INTEGER NOT NULL
  );

  -- La bouffe. Les valeurs sont pour "quantite" + "unite" (100 g, 1 tranche...)
  CREATE TABLE aliments (
    id INTEGER PRIMARY KEY,
    nom TEXT NOT NULL,
    quantite REAL NOT NULL,
    unite TEXT NOT NULL,
    kcal REAL NOT NULL,
    proteines REAL NOT NULL,
    glucides REAL,
    lipides REAL
  );

  CREATE TABLE repas (
    id INTEGER PRIMARY KEY,
    date TEXT NOT NULL,
    type TEXT NOT NULL,
    valide INTEGER NOT NULL DEFAULT 0
  );

  -- On recopie le nom et les calories ici : si je corrige un aliment demain,
  -- ce que j'ai mangé hier ne change pas. Malheureusement.
  CREATE TABLE ingredients (
    id INTEGER PRIMARY KEY,
    repas_id INTEGER NOT NULL REFERENCES repas (id),
    nom TEXT NOT NULL,
    quantite REAL NOT NULL,
    unite TEXT NOT NULL,
    kcal REAL NOT NULL,
    proteines REAL NOT NULL
  );

  CREATE TABLE favoris (
    id INTEGER PRIMARY KEY,
    nom TEXT NOT NULL
  );

  CREATE TABLE favoris_ingredients (
    id INTEGER PRIMARY KEY,
    favori_id INTEGER NOT NULL REFERENCES favoris (id),
    aliment_id INTEGER NOT NULL REFERENCES aliments (id),
    quantite REAL NOT NULL
  );

  -- Le suivi : une ligne par jour. Vide (NULL) = pas rempli.
  CREATE TABLE journees (
    date TEXT PRIMARY KEY,
    creatine INTEGER NOT NULL DEFAULT 0,
    gourdes INTEGER NOT NULL DEFAULT 0,
    gainage INTEGER NOT NULL DEFAULT 0,
    pas INTEGER,
    cardio_min INTEGER,
    sommeil_h REAL,
    energie INTEGER,
    moral INTEGER,
    note TEXT NOT NULL DEFAULT ''
  );

  CREATE TABLE mesures (
    date TEXT PRIMARY KEY,
    poids_kg REAL,
    tour_de_taille_cm REAL
  );

  CREATE TABLE reglages (
    cle TEXT PRIMARY KEY,
    valeur TEXT NOT NULL
  );
`;

// J'avais oublié le temps de repos. Dans une app de muscu. Voilà.
const AJOUTS_VERSION_2 = `
  ALTER TABLE exercices ADD COLUMN repos_s INTEGER NOT NULL DEFAULT 90;
  ALTER TABLE exercices ADD COLUMN reserve TEXT NOT NULL DEFAULT '2-3';
  ALTER TABLE exercices ADD COLUMN echec_permis INTEGER NOT NULL DEFAULT 0;
  ALTER TABLE exercices ADD COLUMN consigne TEXT NOT NULL DEFAULT '';

  -- Une seule série n°1 par exercice, même si j'appuie 14 fois sur le bouton
  CREATE UNIQUE INDEX une_serie_par_numero ON series (exercice_id, numero);
`;

const AJOUTS_VERSION_3 = `
  ALTER TABLE ingredients ADD COLUMN aliment_id INTEGER REFERENCES aliments (id);
  ALTER TABLE aliments ADD COLUMN supprime INTEGER NOT NULL DEFAULT 0;
`;

// Le début et la fin sont en millisecondes. Les anciennes séances n'en ont pas, tant pis pour elles.
const AJOUTS_VERSION_4 = `
  ALTER TABLE seances ADD COLUMN debut INTEGER;
  ALTER TABLE seances ADD COLUMN fin INTEGER;
  ALTER TABLE series ADD COLUMN record INTEGER NOT NULL DEFAULT 0;
`;

const AJOUTS_VERSION_7 = `
  -- Le mot du soir, un par jour
  CREATE TABLE messages (
    date TEXT PRIMARY KEY,
    texte TEXT NOT NULL,
    auteur TEXT NOT NULL
  );

  -- Une ligne par palier gagné : 1 = bronze, 4 = platine
  CREATE TABLE badges (
    cle TEXT NOT NULL,
    niveau INTEGER NOT NULL,
    date TEXT NOT NULL,
    PRIMARY KEY (cle, niveau)
  );

  -- Seulement les quêtes réussies. Les ratées, on fait comme si elles n'avaient jamais existé.
  CREATE TABLE quetes (
    date TEXT PRIMARY KEY,
    cle TEXT NOT NULL
  );
`;

const AJOUTS_VERSION_8 = `
  -- La discussion de la semaine avec le coach.
  -- "avant" = le programme et les calories d'avant, pour pouvoir annuler ce qu'il a changé
  CREATE TABLE discussion (
    id INTEGER PRIMARY KEY,
    semaine TEXT NOT NULL,
    role TEXT NOT NULL,
    texte TEXT NOT NULL,
    changements TEXT NOT NULL DEFAULT '',
    avant TEXT,
    annule INTEGER NOT NULL DEFAULT 0
  );
`;

const AJOUTS_VERSION_9 = `
  -- 1 = séance faite un jour sans. Elle compte, mais pas pour choisir les prochaines charges.
  ALTER TABLE seances ADD COLUMN allegee INTEGER NOT NULL DEFAULT 0;
`;

const AJOUTS_VERSION_10 = `
  -- Les messages à moi-même, fermés jusqu'à leur date d'ouverture
  CREATE TABLE capsules (
    id INTEGER PRIMARY KEY,
    creee TEXT NOT NULL,
    ouverture TEXT NOT NULL,
    texte TEXT NOT NULL,
    lue INTEGER NOT NULL DEFAULT 0
  );
`;

const AJOUTS_VERSION_11 = `
  -- Pourquoi la séance a sauté. Le tribunal garde tout, même les excuses nulles.
  CREATE TABLE excuses (
    date TEXT PRIMARY KEY,
    motif TEXT NOT NULL
  );
`;

const AJOUTS_VERSION_12 = `
  -- Le meilleur score de chaque grille de bingo. semaine = le lundi
  CREATE TABLE bingos (
    semaine TEXT PRIMARY KEY,
    lignes INTEGER NOT NULL,
    cases INTEGER NOT NULL
  );
`;

const AJOUTS_VERSION_13 = `
  -- Ce que la montre a mesuré : une ligne par jour et par constante
  CREATE TABLE sante (
    date TEXT NOT NULL,
    cle TEXT NOT NULL,
    valeur REAL NOT NULL,
    PRIMARY KEY (date, cle)
  );
`;
