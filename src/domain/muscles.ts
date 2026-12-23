import { Muscle, MUSCLES } from './catalogue';

// Qui a bossé cette semaine, et qui s'est caché derrière les autres.

// Environ 10 séries par muscle et par semaine : c'est le repère qui revient dans les études.
// En dessous ça progresse quand même, juste moins vite.
export const SERIES_CONSEILLEES = 10;

// 0 = rien fait, 3 = objectif atteint. Sert à choisir la couleur sur le dessin.
export function niveauDuMuscle(series: number): 0 | 1 | 2 | 3 {
  if (series === 0) return 0;
  if (series < SERIES_CONSEILLEES / 2) return 1;
  return series < SERIES_CONSEILLEES ? 2 : 3;
}

// Une phrase sur les muscles à zéro. Les mollets y sont souvent. Désolé les mollets.
export function direLesOublies(total: Record<Muscle, number>): string {
  const oublies = MUSCLES.filter((muscle) => total[muscle] === 0);
  if (oublies.length === MUSCLES.length) return 'Aucune séance terminée sur cette semaine.';
  if (oublies.length === 0) return 'Tout le monde a travaillé. Personne ne se plaint.';
  return `Oubliés : ${oublies.join(', ')}.`;
}
