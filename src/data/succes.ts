import { SQLiteDatabase } from 'expo-sqlite';

import { BadgeGagne, BADGES, niveauAtteint, Stats } from '../domain/badges';
import { trouverExo } from '../domain/catalogue';
import { aujourdhui, joursEntre } from '../domain/dates';
import { semainesDAffilee } from '../domain/seance';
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
  allegee: number;
  tonnage: number;
};

export async function calculerStats(db: SQLiteDatabase): Promise<Stats> {
  const seances = await db.getAllAsync<SeanceVue>(
    `SELECT seances.id, seances.date, seances.nom, seances.debut, seances.allegee,
            COALESCE(SUM(series.kg * series.reps), 0) AS tonnage
     FROM seances
     LEFT JOIN exercices ON exercices.seance_id = seances.id
     LEFT JOIN series ON series.exercice_id = exercices.id
     WHERE seances.finie = 1
     GROUP BY seances.id
     ORDER BY seances.date, seances.id`
  );
  const dates = [...new Set(seances.map((s) => s.date))];
  const heures = seances.flatMap((s) => (s.debut ? [new Date(s.debut).getHours()] : []));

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
    jambes: await compterSeancesDeJambes(db),
    matin: heures.filter((h) => h >= 4 && h < 9).length,
    nuit: heures.filter((h) => h >= 21 || h < 4).length,
    weekend: await nombre(
      db,
      "SELECT COUNT(*) AS n FROM seances WHERE finie = 1 AND strftime('%w', date) IN ('0', '6')"
    ),
    fantome: compterFantomesBattus(seances),
    retour: dates.filter((d, i) => i > 0 && joursEntre(dates[i - 1], d) >= LONGUE_PAUSE).length,
    anciennete: dates.length > 0 ? joursEntre(dates[0], aujourdhui()) : 0,
    commentaires: await nombre(db, "SELECT COUNT(*) AS n FROM exercices WHERE commentaire != ''"),

    ...(await compterLesJours(db)),
    repas: await nombre(db, 'SELECT COUNT(*) AS n FROM repas WHERE valide = 1'),
    favoris: await nombre(db, 'SELECT COUNT(*) AS n FROM favoris'),

    eau: await nombre(db, 'SELECT COUNT(*) AS n FROM journees WHERE gourdes >= 4'),
    creatine: await nombre(db, 'SELECT SUM(creatine) AS n FROM journees'),
    gainage: await nombre(db, 'SELECT SUM(gainage) AS n FROM journees'),
    cardio: await nombre(db, 'SELECT SUM(cardio_min) AS n FROM journees'),
    pas: await nombre(db, 'SELECT SUM(pas) AS n FROM journees'),
    grandeMarche: await nombre(db, 'SELECT MAX(pas) AS n FROM journees'),
    sommeil: await nombre(db, 'SELECT COUNT(*) AS n FROM journees WHERE sommeil_h >= 8'),
    checkins: await nombre(
      db,
      `SELECT COUNT(*) AS n FROM journees
       WHERE sommeil_h IS NOT NULL OR energie IS NOT NULL OR moral IS NOT NULL`
    ),
    pesees: await nombre(db, 'SELECT COUNT(poids_kg) AS n FROM mesures'),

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

// Celles où on n'a pas "oublié" les jambes : au moins 3 exos
async function compterSeancesDeJambes(db: SQLiteDatabase): Promise<number> {
  const lignes = await db.getAllAsync<{ seance_id: number; nom: string }>(
    'SELECT seance_id, nom FROM exercices WHERE id IN (SELECT exercice_id FROM series)'
  );
  const parSeance = new Map<number, number>();
  for (const { seance_id, nom } of lignes) {
    const muscle = trouverExo(nom)?.muscle;
    if (muscle === 'quadriceps' || muscle === 'ischios' || muscle === 'fessiers') {
      parSeance.set(seance_id, (parSeance.get(seance_id) ?? 0) + 1);
    }
  }
  return [...parSeance.values()].filter((exos) => exos >= 3).length;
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
     WHERE gourdes >= 4 AND creatine = 1 AND (sommeil_h IS NOT NULL OR moral IS NOT NULL)`
  );
  const datesSages = new Set(sages.map((j) => j.date));

  return {
    proteines: assezDeProteines.length,
    calories: pilePoil.length,
    parfaites: assezDeProteines.filter((j) => datesSages.has(j.date)).length,
  };
}

// ---------- Les badges ----------

export async function lireNiveauxGagnes(db: SQLiteDatabase): Promise<Record<string, number>> {
  const lignes = await db.getAllAsync<{ cle: string; niveau: number }>(
    'SELECT cle, MAX(niveau) AS niveau FROM badges GROUP BY cle'
  );
  return Object.fromEntries(lignes.map((l) => [l.cle, l.niveau]));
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
