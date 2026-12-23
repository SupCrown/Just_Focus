import { Muscle, trouverExo } from './catalogue';
import { ajouterJours } from './dates';
import { ExercicePrevu } from './formats';

export type Serie = { kg: number; reps: number };

// Ceux-là montent de 5 kg, tous les autres de 2,5 kg
const MUSCLES_DU_BAS: Muscle[] = ['quadriceps', 'ischios', 'fessiers', 'mollets'];

// Pour les exos qui ne sont pas dans le catalogue, on devine d'après le nom
const EXOS_QUI_FONT_DETESTER_LES_ESCALIERS = [
  'squat',
  'presse',
  'leg ',
  'fente',
  'mollet',
  'hip thrust',
  'soulevé',
  'abducteur',
  'kickback',
];

// "6-8" -> 8, "12" -> 12
export function hautDeFourchette(reps: string): number {
  return Number(reps.split('-').pop());
}

export function augmentation(nomExo: string): number {
  const exo = trouverExo(nomExo);
  if (exo) return MUSCLES_DU_BAS.includes(exo.muscle) ? 5 : 2.5;

  const nom = nomExo.toLowerCase();
  return EXOS_QUI_FONT_DETESTER_LES_ESCALIERS.some((mot) => nom.includes(mot)) ? 5 : 2.5;
}

// La charge utilisée sur le plus de séries. Si égalité, la plus légère (mon dos dit merci).
export function chargeHabituelle(series: Serie[]): number {
  const charges = series.map((s) => s.kg).sort((a, b) => a - b);
  let gagnante = charges[0];
  let meilleurScore = 0;

  for (const kg of charges) {
    const score = charges.filter((autre) => autre === kg).length;
    if (score > meilleurScore) {
      gagnante = kg;
      meilleurScore = score;
    }
  }

  return gagnante;
}

// Double progression : toutes les séries en haut de la fourchette -> on monte.
// Sinon on garde la même charge et on réessaie. La vie, quoi.
export function progresser(exo: ExercicePrevu, derniereFois: Serie[]): number {
  const kg = chargeHabituelle(derniereFois);
  const haut = hautDeFourchette(exo.reps);

  const toutesLesSeries = derniereFois.length >= exo.sets;
  const toutesReussies = derniereFois.every((s) => s.kg >= kg && s.reps >= haut);

  return toutesLesSeries && toutesReussies ? kg + augmentation(exo.name) : kg;
}

// La charge à mettre aujourd'hui :
// 1. la semaine du plan, c'est le plan qui décide
// 2. les semaines d'après, s'il n'y a pas de nouveau plan, c'est la double progression
// 3. si la charge est "à caler", on reprend la dernière utilisée, où que ce soit
export function chargeVisee(
  exo: ExercicePrevu,
  debutDuPlan: string,
  date: string,
  memeSeance: Serie[],
  nImporteOu: Serie[]
): number | null {
  const planPerime = date >= ajouterJours(debutDuPlan, 7);

  if (planPerime && memeSeance.length > 0) {
    return progresser(exo, memeSeance);
  }
  if (exo.kg !== null) {
    return exo.kg;
  }
  return nImporteOu.length > 0 ? chargeHabituelle(nImporteOu) : null;
}

// Record = charge × reps plus grand que tout ce qu'il y a dans l'historique.
// La toute première fois ne compte pas, sinon tout est un record et plus rien ne l'est.
export function estUnRecord(serie: Serie, meilleurAvant: number | null): boolean {
  return meilleurAvant !== null && serie.kg * serie.reps > meilleurAvant;
}

// La série avec le plus grand charge × reps
export function meilleureSerie(series: Serie[]): Serie {
  return series.reduce((best, s) => (s.kg * s.reps > best.kg * best.reps ? s : best));
}
