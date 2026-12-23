import { SQLiteDatabase } from 'expo-sqlite';

import { ajouterJours, jourDeLaSemaine } from '../domain/dates';
import { estUnJourDeRepos } from '../domain/formats';
import { ecrireMotDuSoir, Journal } from '../domain/motDuSoir';
import { faireLeBilan } from '../domain/seance';
import { lireJournees } from './journees';
import { trouverPlan } from './plans';
import { lireObjectif } from './reglages';
import { lireRepas } from './repas';
import { trouverSeanceEnCours, trouverSeanceFinie } from './seances';

// auteur = 'app' (écrit d'avance) ou 'coach' (écrit par l'IA)
export type MotDuSoir = { date: string; texte: string; auteur: 'app' | 'coach' };

export async function lireMotDuSoir(db: SQLiteDatabase, date: string): Promise<MotDuSoir | null> {
  return db.getFirstAsync<MotDuSoir>('SELECT * FROM messages WHERE date = ?', date);
}

export async function enregistrerMotDuSoir(db: SQLiteDatabase, mot: MotDuSoir) {
  await db.runAsync(
    'INSERT OR REPLACE INTO messages (date, texte, auteur) VALUES (?, ?, ?)',
    mot.date,
    mot.texte,
    mot.auteur
  );
}

// Rassemble la journée et écrit le mot qui va avec
export async function preparerMotDuSoir(db: SQLiteDatabase, date: string): Promise<MotDuSoir> {
  const journal = await rassemblerLaJournee(db, date);
  return { date, texte: ecrireMotDuSoir(journal), auteur: 'app' };
}

async function rassemblerLaJournee(db: SQLiteDatabase, date: string): Promise<Journal> {
  const plan = await trouverPlan(db, date);
  const objectif = plan ? await lireObjectif(db, plan) : { kcal: 0, proteines: 0 };
  const jourPrevu = plan?.days.find((j) => j.weekday === jourDeLaSemaine(date));

  // Une séance pas encore terminée compte aussi : j'ai transpiré, j'ai juste oublié le bouton
  const enCours = await trouverSeanceEnCours(db);
  const seance =
    (await trouverSeanceFinie(db, date)) ?? (enCours?.date === date ? enCours : null);
  const bilan = seance && faireLeBilan(seance.exercices.flatMap((e) => e.series), null, null);

  const repas = await lireRepas(db, date, date);
  const ingredients = repas.flatMap((r) => r.ingredients);

  const deuxSemaines = await lireJournees(db, ajouterJours(date, -13), date);
  const jour = deuxSemaines.find((j) => j.date === date);

  return {
    date,
    seance: seance && bilan ? { nom: seance.nom, ...bilan } : null,
    seancePrevue: jourPrevu !== undefined && !estUnJourDeRepos(jourPrevu),
    repasNotes: repas.length,
    kcal: ingredients.reduce((total, ing) => total + ing.kcal, 0),
    objectifKcal: objectif.kcal,
    proteines: ingredients.reduce((total, ing) => total + ing.proteines, 0),
    objectifProteines: objectif.proteines,
    gourdes: jour?.gourdes ?? 0,
    sommeil: jour?.sommeil_h ?? null,
    energie: jour?.energie ?? null,
    moral: jour?.moral ?? null,
    douleur: seance?.douleur ? seance.douleur_zone : null,
    joursDeMoralBas: compterMoralBas(deuxSemaines, date),
  };
}

// Remonte les jours un par un, et s'arrête au premier où ça allait (ou pas noté)
function compterMoralBas(jours: { date: string; moral: number | null }[], date: string): number {
  let total = 0;
  for (let i = 0; i < 14; i++) {
    const jour = jours.find((j) => j.date === ajouterJours(date, -i));
    if (!jour?.moral || jour.moral > 2) break;
    total++;
  }
  return total;
}
