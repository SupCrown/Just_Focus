import { z } from 'zod';

import { CoachPlan, formatPlan } from './formats';

// Au-delà de 5 erreurs, le fichier a surtout besoin d'être refait
const MAX_CATASTROPHES = 5;

// Vérifie qu'un fichier est bien un plan. Sinon, erreur avec la liste de ce qui cloche.
export function lirePlan(contenu: unknown): CoachPlan {
  const resultat = formatPlan.safeParse(contenu);

  if (resultat.success) {
    return resultat.data;
  }

  const catastrophes = resultat.error.issues.map(expliquer);
  const lignes = catastrophes.slice(0, MAX_CATASTROPHES);
  const reste = catastrophes.length - lignes.length;

  if (reste > 0) {
    lignes.push(`... et ${reste} autre(s) problème(s)`);
  }

  throw new Error(`Ce fichier n'est pas un plan valide :\n- ${lignes.join('\n- ')}`);
}

// Exemple : "days 1 > exercises 2 > kg : entrée invalide..."
function expliquer(souci: z.core.$ZodIssue): string {
  let chemin = '';

  for (const morceau of souci.path) {
    if (typeof morceau === 'number') {
      // Les humains comptent à partir de 1. Je crois. Je ne suis plus très sûr.
      chemin += ` ${morceau + 1}`;
    } else {
      chemin += chemin === '' ? String(morceau) : ` > ${String(morceau)}`;
    }
  }

  return chemin === '' ? souci.message : `${chemin} : ${souci.message}`;
}
