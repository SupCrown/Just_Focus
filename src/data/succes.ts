import { SQLiteDatabase } from 'expo-sqlite';

import { BadgeGagne, BADGES, niveauAtteint, RangGagne, Stats } from '../domain/badges';
import { trouverExo } from '../domain/catalogue';
import { aujourdhui, jourDeLaSemaine, joursEntre } from '../domain/dates';
import { faireLeBilan, semainesDAffilee } from '../domain/seance';
import { CHECK_IN_FAIT } from './journees';
import { trouverPlan } from './plans';
import { ecrireReglage, lireObjectif, lireReglage } from './reglages';

// ---------- Compter tout ce qui se compte ----------

const LONGUE_PAUSE = 14; // jours

async function nombre(db: SQLiteDatabase, sql: string): Promise<number> {
  const ligne = await db.getFirstAsync<{ n: number | null }>(sql);
  return ligne?.n ?? 0;
}

type SeanceVue = {
  id: number;
  date: string;
  nom: string;
  debut: number | null;
  fin: number | null;
  allegee: number;
  tonnage: number;
  reps: number;
};

export async function calculerStats(db: SQLiteDatabase): Promise<Stats> {
  const seances = await db.getAllAsync<SeanceVue>(
    `SELECT seances.id, seances.date, seances.nom, seances.debut, seances.fin, seances.allegee,
            COALESCE(SUM(series.kg * series.reps), 0) AS tonnage,
            COALESCE(SUM(series.reps), 0) AS reps
     FROM seances
     LEFT JOIN exercices ON exercices.seance_id = seances.id
     LEFT JOIN series ON series.exercice_id = exercices.id
     WHERE seances.finie = 1
     GROUP BY seances.id
     ORDER BY seances.date, seances.id`
  );
  const dates = [...new Set(seances.map((s) => s.date))];
  const heures = seances.flatMap((s) => (s.debut ? [new Date(s.debut).getHours()] : []));
  const durees = seances.flatMap((s) => faireLeBilan([], s.debut, s.fin).minutes ?? []);

  return {
    seances: seances.length,
    tonnage: await nombre(db, 'SELECT SUM(kg * reps) AS n FROM series'),
    series: await nombre(db, 'SELECT COUNT(*) AS n FROM series'),
    reps: await nombre(db, 'SELECT SUM(reps) AS n FROM series'),
    records: await nombre(db, 'SELECT SUM(record) AS n FROM series'),
    semaines: semainesDAffilee(dates, aujourdhui()),
    squat: await chargeMax(db, 'Squat%'),
    couche: await chargeMax(db, 'Développé couché%'),
    souleve: await chargeMax(db, 'Soulevé de terre%'),
    exos: await nombre(
      db,
      `SELECT COUNT(DISTINCT nom) AS n FROM exercices
       WHERE id IN (SELECT exercice_id FROM series)`
    ),
    ...(await compterParMuscle(db)),
    centurion: Math.max(0, ...seances.map((s) => s.reps)),
    squatteur: Math.max(0, ...durees),
    eclair: durees.filter((minutes) => minutes < 30).length,
    matin: heures.filter((h) => h >= 4 && h < 9).length,
    nuit: heures.filter((h) => h >= 21 || h < 4).length,
    weekend: await nombre(
      db,
      "SELECT COUNT(*) AS n FROM seances WHERE finie = 1 AND strftime('%w', date) IN ('0', '6')"
    ),
    lundi: await nombre(
      db,
      `SELECT COUNT(DISTINCT seances.id) AS n FROM seances
       JOIN exercices ON exercices.seance_id = seances.id
       JOIN series ON series.exercice_id = exercices.id
       WHERE seances.finie = 1 AND strftime('%w', seances.date) = '1'
         AND exercices.nom LIKE 'Développé couché%'`
    ),
    // Les jours où tout le monde mange et où personne n'a pied à la salle
    noel: dates.filter((d) => ['12-24', '12-25', '12-31', '01-01'].includes(d.slice(5))).length,
    vendredi13: dates.filter((d) => d.endsWith('-13') && jourDeLaSemaine(d) === 'friday').length,
    fantome: compterFantomesBattus(seances),
    retour: dates.filter((d, i) => i > 0 && joursEntre(dates[i - 1], d) >= LONGUE_PAUSE).length,
    anciennete: dates.length > 0 ? joursEntre(dates[0], aujourdhui()) : 0,
    commentaires: await nombre(db, "SELECT COUNT(*) AS n FROM exercices WHERE commentaire != ''"),

    ...(await compterLesJours(db)),
    repas: await nombre(db, 'SELECT COUNT(*) AS n FROM repas WHERE valide = 1'),
    favoris: await nombre(db, 'SELECT COUNT(*) AS n FROM favoris'),
    collations: await nombre(
      db,
      "SELECT COUNT(*) AS n FROM repas WHERE valide = 1 AND type = 'collation'"
    ),
    skyr: await compterAliment(db, ['skyr']),
    // SQLite ne sait pas que Œ et œ, c'est la même lettre. Moi non plus avant ce soir.
    // Et dans "bœuf", il y a "œuf". Je ne dors plus. (le _ remplace n'importe quelle lettre)
    oeufs: await compterAliment(db, ['Œuf', 'œuf', 'oeuf'], ['b_uf', 'boeuf']),
    poulet: await compterAliment(db, ['poulet']),
    pizza: await compterAliment(db, ['pizza']),

    eau: await nombre(db, 'SELECT COUNT(*) AS n FROM journees WHERE gourdes >= 4'),
    creatine: await nombre(db, 'SELECT SUM(creatine) AS n FROM journees'),
    gainage: await nombre(db, 'SELECT SUM(gainage) AS n FROM journees'),
    cardio: await nombre(db, 'SELECT SUM(cardio_min) AS n FROM journees'),
    pas: await nombre(db, 'SELECT SUM(pas) AS n FROM journees'),
    grandeMarche: await nombre(db, 'SELECT MAX(pas) AS n FROM journees'),
    sommeil: await nombre(db, 'SELECT COUNT(*) AS n FROM journees WHERE sommeil_h >= 8'),
    checkins: await nombre(db, `SELECT COUNT(*) AS n FROM journees WHERE ${CHECK_IN_FAIT}`),
    pesees: await nombre(db, 'SELECT COUNT(poids_kg) AS n FROM mesures'),
    dormeur: await nombre(db, 'SELECT MAX(sommeil_h) AS n FROM journees'),
    moral: await nombre(db, 'SELECT COUNT(*) AS n FROM journees WHERE moral = 5'),

    montre: await nombre(db, 'SELECT COUNT(DISTINCT date) AS n FROM sante'),
    distance: await nombre(db, "SELECT SUM(valeur) AS n FROM sante WHERE cle = 'distance'"),
    chauffage: await nombre(db, "SELECT SUM(valeur) AS n FROM sante WHERE cle = 'calories'"),

    tribunal: await nombre(db, 'SELECT COUNT(*) AS n FROM excuses'),
    flemme: await nombre(db, "SELECT COUNT(*) AS n FROM excuses WHERE motif = 'flemme'"),
    pluie: await nombre(db, "SELECT COUNT(*) AS n FROM excuses WHERE motif = 'pluie'"),
    rattrapages: await lireReglage(db, 'compteur-rattrapages', 0),
    bingo: await nombre(db, 'SELECT COUNT(*) AS n FROM bingos WHERE lignes > 0'),
    capsules: await nombre(db, 'SELECT COUNT(*) AS n FROM capsules'),
    collection: await nombre(db, 'SELECT COUNT(DISTINCT cle) AS n FROM badges'),

    quetes: await nombre(db, 'SELECT COUNT(*) AS n FROM quetes'),
    sauvegardes: await lireReglage(db, 'compteur-sauvegardes', 0),
    bavard: await lireReglage(db, 'compteur-coach', 0),
  };
}

// "Squat%" = tous les exos qui commencent par Squat
async function chargeMax(db: SQLiteDatabase, debutDuNom: string): Promise<number> {
  const ligne = await db.getFirstAsync<{ n: number | null }>(
    `SELECT MAX(series.kg) AS n FROM series
     JOIN exercices ON exercices.id = series.exercice_id
     WHERE exercices.nom LIKE ?`,
    debutDuNom
  );
  return ligne?.n ?? 0;
}

const BARRE_A_VIDE = 20; // kg

type ExoFait = { seance_id: number; nom: string; series: number; reps: number; a_vide: number };

// Tout ce qui dépend du muscle ou du matériel : la base ne les connaît pas, le catalogue oui
async function compterParMuscle(db: SQLiteDatabase) {
  const exos = await db.getAllAsync<ExoFait>(
    `SELECT exercices.seance_id AS seance_id, exercices.nom AS nom,
            COUNT(*) AS series, SUM(series.reps) AS reps, SUM(series.kg = ${BARRE_A_VIDE}) AS a_vide
     FROM exercices
     JOIN series ON series.exercice_id = exercices.id
     GROUP BY exercices.id`
  );
  const jambesParSeance = new Map<number, number>();
  const total = { biceps: 0, mollets: 0, tractions: 0, barre: 0 };

  for (const { seance_id, nom, series, reps, a_vide } of exos) {
    const exo = trouverExo(nom);
    const muscle = exo?.muscle;
    if (muscle === 'biceps' || muscle === 'mollets') total[muscle] += series;
    if (nom.startsWith('Traction')) total.tractions += reps;
    if (exo?.materiel === 'barre') total.barre += a_vide;
    if (muscle === 'quadriceps' || muscle === 'ischios' || muscle === 'fessiers') {
      jambesParSeance.set(seance_id, (jambesParSeance.get(seance_id) ?? 0) + 1);
    }
  }

  // Une vraie séance de jambes, c'est 3 exos minimum. En dessous c'est de la figuration.
  const jambes = [...jambesParSeance.values()].filter((combien) => combien >= 3).length;
  return { ...total, jambes };
}

// Combien de fois un aliment a été mangé, d'après un bout de son nom
async function compterAliment(
  db: SQLiteDatabase,
  morceaux: string[],
  sauf: string[] = []
): Promise<number> {
  const ligne = await db.getFirstAsync<{ n: number }>(
    `SELECT COUNT(*) AS n FROM ingredients
     WHERE repas_id IN (SELECT id FROM repas WHERE valide = 1)
       AND (${morceaux.map(() => 'nom LIKE ?').join(' OR ')})
       ${sauf.map(() => 'AND nom NOT LIKE ?').join(' ')}`,
    ...[...morceaux, ...sauf].map((morceau) => `%${morceau}%`)
  );
  return ligne?.n ?? 0;
}

// Le fantôme, c'est moi la dernière fois que j'ai fait cette séance
function compterFantomesBattus(seances: SeanceVue[]): number {
  const derniere = new Map<string, number>();
  let battus = 0;
  for (const { nom, tonnage, allegee } of seances) {
    if (allegee) continue;
    const avant = derniere.get(nom);
    if (avant !== undefined && tonnage > avant) battus++;
    derniere.set(nom, tonnage);
  }
  return battus;
}

type JourMange = { date: string; kcal: number; proteines: number };

async function compterLesJours(db: SQLiteDatabase) {
  const plan = await trouverPlan(db, aujourdhui());
  if (!plan) return { proteines: 0, calories: 0, parfaites: 0 };
  const objectif = await lireObjectif(db, plan);

  const jours = await db.getAllAsync<JourMange>(
    `SELECT repas.date AS date, SUM(ingredients.kcal) AS kcal,
            SUM(ingredients.proteines) AS proteines
     FROM repas JOIN ingredients ON ingredients.repas_id = repas.id
     WHERE repas.valide = 1
     GROUP BY repas.date`
  );
  // À 5 g près, on ne va pas chipoter
  const assezDeProteines = jours.filter((j) => j.proteines >= objectif.proteines - 5);
  const pilePoil = jours.filter((j) => Math.abs(j.kcal - objectif.kcal) <= objectif.kcal * 0.1);

  // Eau, créatine et check-in le même jour. Avec les protéines, c'est la journée parfaite.
  const sages = await db.getAllAsync<{ date: string }>(
    `SELECT date FROM journees
     WHERE gourdes >= 4 AND creatine = 1 AND ${CHECK_IN_FAIT}`
  );
  const datesSages = new Set(sages.map((j) => j.date));

  return {
    proteines: assezDeProteines.length,
    calories: pilePoil.length,
    parfaites: assezDeProteines.filter((j) => datesSages.has(j.date)).length,
  };
}

// ---------- Les badges ----------

// Tous les rangs gagnés avec leur date, du bronze au platine
export function lireRangsGagnes(db: SQLiteDatabase): Promise<RangGagne[]> {
  return db.getAllAsync<RangGagne>('SELECT cle, niveau, date FROM badges ORDER BY niveau');
}

export async function lireNiveauxGagnes(db: SQLiteDatabase): Promise<Record<string, number>> {
  const lignes = await db.getAllAsync<{ cle: string; niveau: number }>(
    'SELECT cle, MAX(niveau) AS niveau FROM badges GROUP BY cle'
  );
  return Object.fromEntries(lignes.map((l) => [l.cle, l.niveau]));
}

// L'or et le platine sont devenus bien plus durs. Ceux d'avant repassent à l'argent,
// et verifierBadges rend aussitôt ceux qui sont encore mérités. Désolé, moi du passé.
export async function remettreLOrEnJeu(db: SQLiteDatabase) {
  await db.execAsync(`
    INSERT OR IGNORE INTO badges (cle, niveau, date)
      SELECT cle, 2, MIN(date) FROM badges WHERE niveau > 2 GROUP BY cle;
    DELETE FROM badges WHERE niveau > 2;
  `);
}

// Regarde si des paliers viennent de tomber. Un badge gagné l'est pour toujours,
// même si je perds ma série de semaines. Surtout si je perds ma série de semaines.
export async function verifierBadges(db: SQLiteDatabase): Promise<BadgeGagne[]> {
  const stats = await calculerStats(db);
  const dejaGagnes = await lireNiveauxGagnes(db);
  const nouveaux: BadgeGagne[] = [];

  for (const badge of BADGES) {
    const niveau = niveauAtteint(badge, stats);
    if (niveau <= (dejaGagnes[badge.cle] ?? 0)) continue;

    await db.runAsync(
      'INSERT OR IGNORE INTO badges (cle, niveau, date) VALUES (?, ?, ?)',
      badge.cle,
      niveau,
      aujourdhui()
    );
    nouveaux.push({ badge, niveau });
  }
  return nouveaux;
}

// Pour ce qui n'est rangé nulle part ailleurs : "encore un de plus"
export async function compterUnDePlus(db: SQLiteDatabase, quoi: 'sauvegardes' | 'coach' | 'rattrapages') {
  const cle = `compteur-${quoi}`;
  await ecrireReglage(db, cle, (await lireReglage(db, cle, 0)) + 1);
}

// ---------- Les quêtes ----------

export async function queteReussie(db: SQLiteDatabase, date: string): Promise<boolean> {
  const ligne = await db.getFirstAsync<{ date: string }>(
    'SELECT date FROM quetes WHERE date = ?',
    date
  );
  return ligne !== null;
}

export async function reussirQuete(db: SQLiteDatabase, date: string, cle: string) {
  await db.runAsync('INSERT OR IGNORE INTO quetes (date, cle) VALUES (?, ?)', date, cle);
}
