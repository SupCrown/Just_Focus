import { ajouterJours, lundiDe } from './dates';
import { JourPrevu } from './formats';
import { Serie } from './progression';

const SECONDES_PAR_SERIE = 40;

export function compterSeries(jour: JourPrevu): number {
  return jour.exercises.reduce((total, exo) => total + exo.sets, 0);
}

// À peu près combien de temps ça va prendre, arrondi à 5 minutes.
// Ne compte pas le temps passé à chercher une machine libre ni à choisir la musique.
export function estimerMinutes(jour: JourPrevu): number {
  let secondes = 0;

  for (const exo of jour.exercises) {
    secondes += exo.sets * (SECONDES_PAR_SERIE + exo.restSec);
  }
  for (const supplice of jour.finishers) {
    const unTour = (supplice.durationSec ?? 0) + (supplice.restSec ?? 0);
    secondes += (supplice.durationMin ?? 0) * 60 + (supplice.sets ?? 1) * unTour;
  }

  return Math.max(5, Math.round(secondes / 60 / 5) * 5);
}

export type BilanDeSeance = {
  series: number;
  // Tout ce qui a été soulevé, en kg
  tonnage: number;
  records: number;
  // null si on ne sait pas, ou si c'est n'importe quoi
  minutes: number | null;
};

type SerieAvecRecord = Serie & { record: number };

export function faireLeBilan(
  series: SerieAvecRecord[],
  debut: number | null,
  fin: number | null
): BilanDeSeance {
  const minutes = debut !== null && fin !== null ? Math.round((fin - debut) / 60000) : null;

  return {
    series: series.length,
    tonnage: series.reduce((total, s) => total + s.kg * s.reps, 0),
    records: series.filter((s) => s.record === 1).length,
    // Plus de 5 h = j'ai oublié d'appuyer sur "Terminer" et je suis rentré chez moi
    minutes: minutes !== null && minutes > 0 && minutes <= 300 ? minutes : null,
  };
}

// Combien de semaines d'affilée avec au moins 3 séances.
// La semaine en cours compte si c'est déjà bon, mais ne casse pas la série si elle n'est pas finie.
export function semainesDAffilee(datesDesSeances: string[], aujourdhui: string): number {
  const MINIMUM = 3;
  const parSemaine = new Map<string, number>();

  for (const date of datesDesSeances) {
    const lundi = lundiDe(date);
    parSemaine.set(lundi, (parSemaine.get(lundi) ?? 0) + 1);
  }

  const semaineOk = (lundi: string) => (parSemaine.get(lundi) ?? 0) >= MINIMUM;

  const celleCi = lundiDe(aujourdhui);
  let total = semaineOk(celleCi) ? 1 : 0;
  let lundi = ajouterJours(celleCi, -7);

  while (semaineOk(lundi)) {
    total++;
    lundi = ajouterJours(lundi, -7);
  }

  return total;
}
