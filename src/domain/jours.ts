import { Bilan } from './bouffe';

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
};

export function checkInFait(jour: JourResume): boolean {
  return jour.sommeil !== null || jour.energie !== null || jour.moral !== null;
}

export function jourVide(jour: JourResume): boolean {
  return !jour.seance && jour.kcal === 0 && jour.gourdes === 0 && !checkInFait(jour);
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
