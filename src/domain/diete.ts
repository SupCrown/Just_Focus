import { But } from './programme';

export type Corps = {
  sexe: 'homme' | 'femme' | 'autre';
  age: number;
  tailleCm: number;
  poidsKg: number;
};

export type Diete = {
  kcal: number;
  proteines: number;
  // Un avertissement à montrer, ou rien
  attention: string;
};

// Formule de Mifflin-St Jeor : ce que le corps brûle allongé à ne rien faire.
// C'est une moyenne sur plein de gens, donc à 200 kcal près. La balance tranchera.
export function metabolismeAuRepos({ sexe, age, tailleCm, poidsKg }: Corps): number {
  const correction = { homme: 5, femme: -161, autre: -78 }[sexe];
  return 10 * poidsKg + 6.25 * tailleCm - 5 * age + correction;
}

const ECART: Record<But, number> = { muscle: 1.08, force: 1.05, seche: 0.85, forme: 1 };
const PROTEINES_PAR_KG: Record<But, number> = { muscle: 1.8, force: 1.8, seche: 2, forme: 1.6 };

export function calculerDiete(corps: Corps, but: But, seances: number): Diete {
  const repos = metabolismeAuRepos(corps);
  const maintien = repos * (1.4 + 0.05 * seances);

  const metres = corps.tailleCm / 100;
  const imc = corps.poidsKg / (metres * metres);

  let ecart = ECART[but];
  let attention = '';

  // Pas de blague ici : la sèche n'est pas pour tout le monde
  if (but === 'seche' && corps.age < 18) {
    ecart = 1;
    attention = 'Avant 18 ans, on ne coupe pas les calories. Je te mets de quoi maintenir ton poids.';
  } else if (but === 'seche' && imc < 20) {
    ecart = 1;
    attention =
      'À ton poids, une sèche serait risquée. Je te mets de quoi le maintenir. Parles-en à un médecin si tu veux en perdre.';
  }

  // Au-dessus d'un IMC de 30, on compte les protéines sur un poids plus bas, sinon c'est ingérable
  const poidsUtile = Math.min(corps.poidsKg, 30 * metres * metres);

  return {
    // Jamais sous le métabolisme de repos
    kcal: Math.round(Math.max(repos, maintien * ecart) / 50) * 50,
    proteines: Math.round((poidsUtile * PROTEINES_PAR_KG[but]) / 5) * 5,
    attention,
  };
}
