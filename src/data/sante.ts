import type * as HealthConnect from 'react-native-health-connect';
import type { RecordType } from 'react-native-health-connect';
import { SQLiteDatabase } from 'expo-sqlite';

import { ajouterJours, aujourdhui, joursEntre } from '../domain/dates';
import { CleSante, compterSommeil, Mesures, moyenneSimple, nettoyer } from '../domain/sante';
import { ecrireReglage, lireReglage } from './reglages';

// La montre parle à OHealth, OHealth parle à Health Connect (le coffre santé d'Android),
// et nous on lit dans Health Connect. Oui, c'est le téléphone arabe. Avec mon cœur dedans.
// On lit seulement, on n'écrit jamais rien dans le coffre.

const PREMIERE_FOIS = 30; // jours. Android ne donne pas plus vieux sans autorisation spéciale.
const RATTRAPAGE = 7; // une fois par jour, au cas où la montre était restée dans un tiroir

// Le module n'existe que dans la vraie app : ailleurs (Expo Go) il plante dès qu'on le regarde
function ouvrirLeModule(): typeof HealthConnect | null {
  try {
    return require('react-native-health-connect');
  } catch {
    return null;
  }
}

// ---------- Ce qu'on sait lire ----------

type Periode = { operator: 'between'; startTime: string; endTime: string };

const minuit = (date: string) => new Date(`${date}T00:00:00`).toISOString();

// Toujours la journée entière, même si elle n'est pas finie :
// certaines applis rangent les pas dans un seul paquet "de minuit à minuit".
function journeeEntiere(date: string): Periode {
  return {
    operator: 'between',
    startTime: minuit(date),
    endTime: minuit(ajouterJours(date, 1)),
  };
}

type Lecteur = (hc: typeof HealthConnect, periode: Periode, date: string) => Promise<Mesures>;

const LECTEURS: Partial<Record<RecordType, Lecteur>> = {
  Steps: async (hc, timeRangeFilter) => {
    const total = await hc.aggregateRecord({ recordType: 'Steps', timeRangeFilter });
    return { pas: total.COUNT_TOTAL };
  },
  SleepSession: async (hc, periode, date) => {
    // On remonte à la veille midi pour attraper le début de la nuit
    const startTime = new Date(Date.parse(periode.startTime) - 12 * 3_600_000).toISOString();
    const { records } = await hc.readRecords('SleepSession', {
      timeRangeFilter: { ...periode, startTime },
    });
    const nuits = records.map((nuit) => ({
      appli: nuit.metadata?.dataOrigin ?? '',
      debut: nuit.startTime,
      fin: nuit.endTime,
      etapes: (nuit.stages ?? []).map((etape) => ({
        type: etape.stage,
        debut: etape.startTime,
        fin: etape.endTime,
      })),
    }));
    return compterSommeil(nuits, date);
  },
  TotalCaloriesBurned: async (hc, periode) => {
    // On s'arrête à la dernière mesure reçue : pas question de compter les calories du futur
    const { records } = await hc.readRecords('TotalCaloriesBurned', {
      timeRangeFilter: periode,
      ascendingOrder: false,
    });
    if (records.length === 0) return {};
    const derniere = Math.max(...records.map((r) => Date.parse(r.endTime)));
    const fin = Math.min(derniere, Date.parse(periode.endTime));
    const total = await hc.aggregateRecord({
      recordType: 'TotalCaloriesBurned',
      timeRangeFilter: { ...periode, endTime: new Date(fin).toISOString() },
    });
    return { calories: total.ENERGY_TOTAL.inKilocalories };
  },
  ActiveCaloriesBurned: async (hc, timeRangeFilter) => {
    const total = await hc.aggregateRecord({ recordType: 'ActiveCaloriesBurned', timeRangeFilter });
    return { actives: total.ACTIVE_CALORIES_TOTAL.inKilocalories };
  },
  Distance: async (hc, timeRangeFilter) => {
    const total = await hc.aggregateRecord({ recordType: 'Distance', timeRangeFilter });
    return { distance: total.DISTANCE.inKilometers };
  },
  FloorsClimbed: async (hc, timeRangeFilter) => {
    const total = await hc.aggregateRecord({ recordType: 'FloorsClimbed', timeRangeFilter });
    return { etages: total.FLOORS_CLIMBED_TOTAL };
  },
  ExerciseSession: async (hc, timeRangeFilter) => {
    const total = await hc.aggregateRecord({ recordType: 'ExerciseSession', timeRangeFilter });
    return { sport: total.EXERCISE_DURATION_TOTAL.inSeconds / 60 };
  },
  HeartRate: async (hc, timeRangeFilter) => {
    const total = await hc.aggregateRecord({ recordType: 'HeartRate', timeRangeFilter });
    return { coeur: total.BPM_AVG, coeurMin: total.BPM_MIN, coeurMax: total.BPM_MAX };
  },
  RestingHeartRate: async (hc, timeRangeFilter) => {
    const total = await hc.aggregateRecord({ recordType: 'RestingHeartRate', timeRangeFilter });
    return { repos: total.BPM_AVG };
  },
  BloodPressure: async (hc, timeRangeFilter) => {
    const total = await hc.aggregateRecord({ recordType: 'BloodPressure', timeRangeFilter });
    return {
      tensionHaute: total.SYSTOLIC_AVG.inMillimetersOfMercury,
      tensionBasse: total.DIASTOLIC_AVG.inMillimetersOfMercury,
    };
  },
  // Ceux d'en dessous n'ont pas de total tout prêt, alors on fait la moyenne nous-mêmes
  HeartRateVariabilityRmssd: async (hc, timeRangeFilter) => {
    const { records } = await hc.readRecords('HeartRateVariabilityRmssd', { timeRangeFilter });
    return { vfc: moyenneSimple(records.map((r) => r.heartRateVariabilityMillis)) };
  },
  OxygenSaturation: async (hc, timeRangeFilter) => {
    const { records } = await hc.readRecords('OxygenSaturation', { timeRangeFilter });
    return { oxygene: moyenneSimple(records.map((r) => r.percentage)) };
  },
  RespiratoryRate: async (hc, timeRangeFilter) => {
    const { records } = await hc.readRecords('RespiratoryRate', { timeRangeFilter });
    return { respiration: moyenneSimple(records.map((r) => r.rate)) };
  },
  BodyTemperature: async (hc, timeRangeFilter) => {
    const { records } = await hc.readRecords('BodyTemperature', { timeRangeFilter });
    return { temperature: moyenneSimple(records.map((r) => r.temperature.inCelsius)) };
  },
  Vo2Max: async (hc, timeRangeFilter) => {
    const { records } = await hc.readRecords('Vo2Max', { timeRangeFilter });
    return { vo2max: moyenneSimple(records.map((r) => r.vo2MillilitersPerMinuteKilogram)) };
  },
};

const TYPES = Object.keys(LECTEURS) as RecordType[];
export const COMBIEN_DE_TYPES = TYPES.length;

// ---------- Les autorisations ----------

export type EtatDuCoffre = {
  // absent = ce téléphone n'a pas Health Connect, vieux = il faut le mettre à jour
  etat: 'absent' | 'vieux' | 'pret';
  // Ce que j'ai accepté de montrer
  autorises: RecordType[];
};

export async function regarderLeCoffre(): Promise<EtatDuCoffre> {
  const hc = ouvrirLeModule();
  const statut = hc ? await hc.getSdkStatus() : 0;

  if (hc && statut === hc.SdkAvailabilityStatus.SDK_UNAVAILABLE_PROVIDER_UPDATE_REQUIRED) {
    return { etat: 'vieux', autorises: [] };
  }
  if (!hc || statut !== hc.SdkAvailabilityStatus.SDK_AVAILABLE) {
    return { etat: 'absent', autorises: [] };
  }
  await hc.initialize();
  const permissions = await hc.getGrantedPermissions();
  return {
    etat: 'pret',
    autorises: TYPES.filter((type) => permissions.some((p) => p.recordType === type)),
  };
}

// Ouvre la fenêtre d'Android où on coche ce qu'on veut bien montrer
export async function demanderLaCle() {
  const hc = ouvrirLeModule();
  if (!hc) return;
  await hc.initialize();
  await hc.requestPermission(TYPES.map((recordType) => ({ accessType: 'read', recordType })));
}

export function ouvrirHealthConnect() {
  ouvrirLeModule()?.openHealthConnectSettings();
}

// ---------- Lire ----------

async function lireUnJour(
  hc: typeof HealthConnect,
  date: string,
  autorises: RecordType[]
): Promise<Mesures> {
  const lectures = autorises.map(async (type) => {
    try {
      return await LECTEURS[type]!(hc, journeeEntiere(date), date);
    } catch (erreur) {
      // Une constante en panne ne doit pas emporter les autres avec elle
      console.warn(`Health Connect, ${type} :`, erreur);
      return {};
    }
  });
  return nettoyer(Object.assign({}, ...(await Promise.all(lectures))));
}

// Le marque-page : Health Connect nous dit ce qui a changé depuis.
// Ça évite de tout relire toutes les 20 secondes pour apprendre que je suis toujours assis.
let marquePage: string | undefined;

async function ilYADuNouveau(hc: typeof HealthConnect, autorises: RecordType[]) {
  const reponse = await hc.getChanges(
    marquePage ? { changesToken: marquePage } : { recordTypes: autorises }
  );
  const premiereFois = marquePage === undefined;
  marquePage = reponse.changesTokenExpired ? undefined : reponse.nextChangesToken;
  return (
    premiereFois ||
    reponse.changesTokenExpired ||
    reponse.upsertionChanges.length > 0 ||
    reponse.deletionChanges.length > 0
  );
}

// Va chercher les nouveautés et les range. Répond true si quelque chose a changé.
// deZero = on vient d'ouvrir l'app, on ne fait confiance à personne et on relit.
export async function actualiserLaSante(
  db: SQLiteDatabase,
  autorises: RecordType[],
  deZero: boolean,
  // Appelé dès que la journée d'aujourd'hui est rangée, sans attendre les vieilles
  aujourdhuiEstLa: () => void
): Promise<boolean> {
  const hc = ouvrirLeModule();
  if (!hc || autorises.length === 0) return false;

  if (deZero) marquePage = undefined;
  if (!(await ilYADuNouveau(hc, autorises))) return false;

  const date = aujourdhui();
  const combien = await compterLesJoursARelire(db, date, autorises);
  let nouveau = false;

  // Du plus récent au plus vieux : aujourd'hui s'affiche avant la semaine dernière
  for (let i = 0; i < combien; i++) {
    const jour = ajouterJours(date, -i);
    const mesures = await lireUnJour(hc, jour, autorises);
    if (await rangerMesures(db, jour, mesures)) nouveau = true;
    if (i === 0 && nouveau) aujourdhuiEstLa();
  }

  await ecrireReglage(db, 'sante-rattrapage', { date, types: autorises.length });
  return nouveau;
}

type Rattrapage = { date: string; types: number };

async function compterLesJoursARelire(
  db: SQLiteDatabase,
  date: string,
  autorises: RecordType[]
): Promise<number> {
  const dernier = await lireReglage<Rattrapage | null>(db, 'sante-rattrapage', null);
  // Nouvelle autorisation = nouvelle constante à aller chercher sur tout le mois
  if (!dernier || dernier.types < autorises.length) return PREMIERE_FOIS;
  if (dernier.date === date) return 2;
  return Math.min(PREMIERE_FOIS, Math.max(RATTRAPAGE, joursEntre(dernier.date, date) + 1));
}

// ---------- Ranger ----------

export async function rangerMesures(
  db: SQLiteDatabase,
  date: string,
  mesures: Mesures
): Promise<boolean> {
  const avant = await lireConstantes(db, date);
  const changees = (Object.keys(mesures) as CleSante[]).filter((c) => mesures[c] !== avant[c]);

  // Même sans changement : j'ai pu vider la case pour redonner la parole à la montre
  const pasRecopies = await recopier(db, date, 'pas', mesures.pas, avant.pas);
  const nuitRecopiee = await recopier(db, date, 'sommeil_h', mesures.sommeil, avant.sommeil);

  for (const cle of changees) {
    await db.runAsync(
      'INSERT OR REPLACE INTO sante (date, cle, valeur) VALUES (?, ?, ?)',
      date,
      cle,
      mesures[cle]!
    );
  }
  return changees.length > 0 || pasRecopies || nuitRecopiee;
}

// Les pas et le sommeil vont aussi dans le suivi, pour les badges, les stats et le reste.
// Sauf si j'ai écrit autre chose à la main : entre la montre et moi, c'est moi qui ai raison.
async function recopier(
  db: SQLiteDatabase,
  date: string,
  colonne: 'pas' | 'sommeil_h',
  valeur: number | undefined,
  avant: number | undefined
): Promise<boolean> {
  if (valeur === undefined) return false;
  const resultat = await db.runAsync(
    `INSERT INTO journees (date, ${colonne}) VALUES (?, ?)
     ON CONFLICT (date) DO UPDATE SET ${colonne} = excluded.${colonne}
     WHERE ${colonne} IS NULL OR (${colonne} = ? AND ${colonne} != excluded.${colonne})`,
    date,
    valeur,
    avant ?? null
  );
  return resultat.changes > 0;
}

// ---------- Relire ----------

export async function lireConstantes(db: SQLiteDatabase, date: string): Promise<Mesures> {
  return (await lireConstantesEntre(db, date, date))[date] ?? {};
}

export async function lireConstantesEntre(
  db: SQLiteDatabase,
  du: string,
  au: string
): Promise<Record<string, Mesures>> {
  const lignes = await db.getAllAsync<{ date: string; cle: CleSante; valeur: number }>(
    'SELECT date, cle, valeur FROM sante WHERE date BETWEEN ? AND ? ORDER BY date',
    du,
    au
  );
  const parJour: Record<string, Mesures> = {};
  for (const { date, cle, valeur } of lignes) {
    parJour[date] = { ...parJour[date], [cle]: valeur };
  }
  return parJour;
}
