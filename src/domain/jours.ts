import { Bilan } from './bouffe';
import { Serie } from './progression';
import { ecrireNombre } from './textes';

// Une journée entière résumée en quelques chiffres.
// Dit comme ça, on dirait que je n'ai rien fait de ma vie.
export type JourResume = {
  date: string;
  // Le nom de la séance faite, ou null
  seance: string | null;
  // Rien n'était prévu ce jour-là
  repos: boolean;
  series: number;
  tonnage: number;
  records: number;
  kcal: number;
  proteines: number;
  gourdes: number;
  sommeil: number | null;
  energie: number | null;
  moral: number | null;
  creatine: boolean;
  gainage: boolean;
  // 0 = rien de noté
  pas: number;
  cardio: number;
};

export function checkInFait(jour: JourResume): boolean {
  return jour.sommeil !== null || jour.energie !== null || jour.moral !== null;
}

export function jourVide(jour: JourResume): boolean {
  return !jour.seance && jour.kcal === 0 && jour.gourdes === 0 && !checkInFait(jour);
}

// Ce qu'un exo a donné : "800 kg" en tout, ou "20 reps" quand il n'y a que mon corps à soulever
export function peserExo(series: Serie[]): string {
  const poids = series.reduce((total, s) => total + s.kg * s.reps, 0);
  const reps = series.reduce((total, s) => total + s.reps, 0);
  return poids > 0 ? `${ecrireNombre(poids)} kg` : `${reps} reps`;
}

// À quel point la journée est remplie, de 0 à 100. Ce n'est pas une note sur moi,
// c'est une note sur ce que j'ai pensé à noter. Nuance importante les jours de pizza.
export function remplissage(jour: JourResume, objectif: Bilan): number {
  if (jourVide(jour)) return 0;

  let points = 0;
  if (jour.seance || jour.repos) points += 35;
  if (checkInFait(jour)) points += 10;
  points += 10 * Math.min(1, jour.gourdes / 4);
  points += 20 * Math.min(1, objectif.proteines > 0 ? jour.proteines / objectif.proteines : 0);

  const ecart = Math.abs(jour.kcal - objectif.kcal) / Math.max(1, objectif.kcal);
  if (ecart <= 0.1) points += 15;
  else if (ecart <= 0.25) points += 8;

  if (jour.sommeil !== null && jour.sommeil >= 7) points += 10;
  else if (jour.sommeil !== null && jour.sommeil >= 6) points += 5;

  return Math.round(points);
}

// Pour le calendrier : 0 = rien, 4 = journée presque parfaite
export function niveauDeChaleur(jour: JourResume, objectif: Bilan): 0 | 1 | 2 | 3 | 4 {
  const part = remplissage(jour, objectif);
  if (part === 0) return 0;
  if (part < 35) return 1;
  if (part < 60) return 2;
  return part < 85 ? 3 : 4;
}
