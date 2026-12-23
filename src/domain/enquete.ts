import { ajouterJours } from './dates';
import { JourResume } from './jours';
import { moyenneDe } from './semaine';

// L'enquête : on compare mes jours "avec" et mes jours "sans" pour voir ce qui change vraiment.
// Ça ne prouve rien du tout (un bon jour en cache souvent un autre), mais ça donne des idées.

type Suspect = {
  question: string;
  avec: string;
  sans: string;
  unite: '/5' | 'h';
  // true = avec, false = sans, null = on ne sait pas, donc on ne compte pas ce jour
  coupable: (jour: JourResume, demain?: JourResume) => boolean | null;
  effet: (jour: JourResume, demain?: JourResume) => number | null;
};

const SUSPECTS: Suspect[] = [
  {
    question: 'Le sommeil change-t-il ton énergie ?',
    avec: '7 h ou plus',
    sans: 'Moins de 7 h',
    unite: '/5',
    coupable: (jour) => (jour.sommeil === null ? null : jour.sommeil >= 7),
    effet: (jour) => jour.energie,
  },
  {
    question: 'La séance change-t-elle ton moral ?',
    avec: 'Jour de séance',
    sans: 'Jour sans',
    unite: '/5',
    coupable: (jour) => jour.seance !== null,
    effet: (jour) => jour.moral,
  },
  {
    question: 'Dors-tu mieux après une séance ?',
    avec: 'Nuit d’après',
    sans: 'Autres nuits',
    unite: 'h',
    coupable: (jour) => jour.seance !== null,
    // La nuit d'après est notée le lendemain
    effet: (_jour, demain) => demain?.sommeil ?? null,
  },
  {
    question: 'Boire change-t-il ton énergie ?',
    avec: '3 gourdes ou plus',
    sans: 'Moins de 3',
    unite: '/5',
    coupable: (jour) => jour.gourdes >= 3,
    effet: (jour) => jour.energie,
  },
  {
    question: 'Marcher change-t-il ton moral ?',
    avec: '8 000 pas ou plus',
    sans: 'Moins de 8 000',
    unite: '/5',
    coupable: (jour) => (jour.pas === 0 ? null : jour.pas >= 8000),
    effet: (jour) => jour.moral,
  },
  {
    question: 'Le sommeil change-t-il ton moral ?',
    avec: '7 h ou plus',
    sans: 'Moins de 7 h',
    unite: '/5',
    coupable: (jour) => (jour.sommeil === null ? null : jour.sommeil >= 7),
    effet: (jour) => jour.moral,
  },
];

const JOURS_MINI = 5; // de chaque côté, sinon c'est du hasard
const ECART_MINI = 0.4;
const ECART_NET = 0.8;

export type Groupe = { nom: string; moyenne: number; jours: number };
export type Piste = {
  question: string;
  conclusion: 'Piste sérieuse' | 'Un indice' | 'Rien trouvé';
  unite: '/5' | 'h';
  avec: Groupe;
  sans: Groupe;
};

export function enqueter(jours: JourResume[]): Piste[] {
  const parDate = new Map(jours.map((jour) => [jour.date, jour]));
  const pistes: Piste[] = [];

  for (const suspect of SUSPECTS) {
    const avec: number[] = [];
    const sans: number[] = [];

    for (const jour of jours) {
      const demain = parDate.get(ajouterJours(jour.date, 1));
      const oui = suspect.coupable(jour, demain);
      const effet = suspect.effet(jour, demain);
      if (oui === null || effet === null) continue;
      (oui ? avec : sans).push(effet);
    }
    if (avec.length < JOURS_MINI || sans.length < JOURS_MINI) continue;

    const groupe = (nom: string, valeurs: number[]): Groupe => ({
      nom,
      moyenne: moyenneDe(valeurs) ?? 0,
      jours: valeurs.length,
    });
    const a = groupe(suspect.avec, avec);
    const b = groupe(suspect.sans, sans);
    const ecart = Math.abs(a.moyenne - b.moyenne);

    pistes.push({
      question: suspect.question,
      unite: suspect.unite,
      conclusion: ecart >= ECART_NET ? 'Piste sérieuse' : ecart >= ECART_MINI ? 'Un indice' : 'Rien trouvé',
      avec: a,
      sans: b,
    });
  }

  // Les plus gros écarts d'abord
  const ecart = (p: Piste) => Math.abs(p.avec.moyenne - p.sans.moyenne);
  return pistes.sort((a, b) => ecart(b) - ecart(a));
}
