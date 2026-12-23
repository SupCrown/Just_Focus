import { Muscle, trouverExo } from './catalogue';

export type Serie = { kg: number; reps: number };

// Ceux-là montent de 5 kg, les haltères de 2 kg, tous les autres de 2,5 kg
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

export function augmentation(nomExo: string): number {
  const exo = trouverExo(nomExo);
  if (exo?.materiel === 'haltères') return 2;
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

// Record = charge × reps plus grand que tout ce qu'il y a dans l'historique.
// La toute première fois ne compte pas, sinon tout est un record et plus rien ne l'est.
export function estUnRecord(serie: Serie, meilleurAvant: number | null): boolean {
  return meilleurAvant !== null && serie.kg * serie.reps > meilleurAvant;
}

// La série avec le plus grand charge × reps
export function meilleureSerie(series: Serie[]): Serie {
  return series.reduce((best, s) => (s.kg * s.reps > best.kg * best.reps ? s : best));
}
