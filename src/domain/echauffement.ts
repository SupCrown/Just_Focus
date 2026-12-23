import { trouverExo } from './catalogue';
import { Serie } from './progression';

const BARRE_VIDE = 20;
const GROS_EXOS = ['squat', 'développé couché'];

const PALIERS = [
  { part: 0.5, reps: 8 },
  { part: 0.7, reps: 5 },
  { part: 0.85, reps: 3 },
];

export function meriteUnEchauffement(nomExo: string): boolean {
  const exo = trouverExo(nomExo);
  if (exo) return exo.type === 'gros' && exo.materiel === 'barre';

  return GROS_EXOS.some((gros) => nomExo.toLowerCase().includes(gros));
}

// Barre vide, puis 50 %, 70 % et 85 % de la charge de travail
export function calculerEchauffement(kgTravail: number): Serie[] {
  const montee = PALIERS.map(({ part, reps }) => ({
    // Arrondi à 2,5 kg : personne n'a de disque de 1,37 kg
    kg: Math.round((kgTravail * part) / 2.5) * 2.5,
    reps,
  }));

  return [{ kg: BARRE_VIDE, reps: 10 }, ...montee].filter(
    (serie, i) => i === 0 || (serie.kg > BARRE_VIDE && serie.kg < kgTravail)
  );
}
