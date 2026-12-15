import { Unite } from '../domain/bouffe';

type Depart = [nom: string, quantite: number, unite: Unite, kcal: number, proteines: number];

// Valeurs approximatives, à corriger dans l'app avec l'étiquette du paquet
export const ALIMENTS_DE_DEPART: Depart[] = [
  ['Blanc de poulet rôti en tranches', 100, 'g', 110, 22],
  ['Thon au naturel égoutté', 100, 'g', 110, 25],
  ['Skyr nature', 100, 'g', 60, 10],
  ['Œuf', 1, 'unité', 75, 6.5],
  ['Riz cuit', 100, 'g', 130, 2.7],
  ['Pâtes cuites', 100, 'g', 150, 5],
  ['Purée de pommes de terre nature', 100, 'g', 80, 2],
  ['Foie (bœuf / volaille)', 100, 'g', 135, 20],
  ['Viande hachée 15 % MG (crue)', 100, 'g', 215, 18],
  ['Viande hachée 5 % MG (crue)', 100, 'g', 125, 21],
  ["Flocons d'avoine", 100, 'g', 370, 13],
  ['Lait demi-écrémé', 100, 'ml', 46, 3.3],
  ['Tortilla de blé', 1, 'unité', 180, 5],
  ['Pain complet', 1, 'tranche', 70, 3],
  ['Banane', 1, 'unité', 100, 1],
  ['Pomme', 1, 'unité', 80, 0],
  ['Légumes vapeur surgelés', 100, 'g', 30, 2],
  ['Emmental râpé', 100, 'g', 380, 28],
  // 600 kcal. J'ai relu trois fois. C'est bien 600.
  ['Beurre de cacahuète', 100, 'g', 600, 25],
  ['Pesto', 100, 'g', 450, 5],
  ['Sauce tomate préparée', 100, 'g', 50, 1.5],
  ['Sauce soja salée', 100, 'ml', 60, 8],
  ['Barre Nature Valley Protein (40 g)', 1, 'unité', 190, 10],
];
