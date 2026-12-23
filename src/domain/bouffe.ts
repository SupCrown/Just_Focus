import { TYPES_DE_REPAS, UNITES } from './formats';

export type Unite = (typeof UNITES)[number];
export type TypeDeRepas = (typeof TYPES_DE_REPAS)[number];
export type Bilan = { kcal: number; proteines: number };

// Les valeurs sont pour "quantite" + "unite" : 100 g, 1 tranche, 1 unité...
export type Aliment = {
  id: number;
  nom: string;
  quantite: number;
  unite: Unite;
  kcal: number;
  proteines: number;
  glucides: number | null;
  lipides: number | null;
};

// Un aliment une fois dans l'assiette.
// aliment_id à null = ajout rapide, il n'existe pas dans la liste des aliments
export type Ingredient = {
  aliment_id: number | null;
  nom: string;
  quantite: number;
  unite: Unite;
  kcal: number;
  proteines: number;
};

export const NOMS_DES_REPAS: Record<TypeDeRepas, string> = {
  'petit-dej': 'Petit-déj',
  midi: 'Midi',
  collation: 'Collation',
  soir: 'Soir',
  autre: 'Autre',
};

// Des noms d'icônes de Material Community Icons
export const ICONES_DES_REPAS: Record<TypeDeRepas, string> = {
  'petit-dej': 'coffee',
  midi: 'white-balance-sunny',
  collation: 'food-apple',
  soir: 'weather-night',
  autre: 'silverware-fork-knife',
};

// Le produit en croix. Le seul truc du collège qui me sert tous les jours.
export function servir(aliment: Aliment, quantite: number): Ingredient {
  const portion = quantite / aliment.quantite;
  return {
    aliment_id: aliment.id,
    nom: aliment.nom,
    quantite,
    unite: aliment.unite,
    kcal: aliment.kcal * portion,
    proteines: aliment.proteines * portion,
  };
}

// Même ingrédient, autre quantité
export function resservir(ingredient: Ingredient, quantite: number): Ingredient {
  const portion = quantite / ingredient.quantite;
  return {
    ...ingredient,
    quantite,
    kcal: ingredient.kcal * portion,
    proteines: ingredient.proteines * portion,
  };
}

export function additionner(ingredients: Ingredient[]): Bilan {
  return {
    kcal: ingredients.reduce((total, ing) => total + ing.kcal, 0),
    proteines: ingredients.reduce((total, ing) => total + ing.proteines, 0),
  };
}

// 100 pour des grammes, 1 pour des œufs. L'inverse serait un sacré petit-déj.
export function quantiteDeBase(unite: Unite): number {
  return unite === 'g' || unite === 'ml' ? 100 : 1;
}

// "Œuf" -> "oeuf", "Pâtes" -> "pates" : pour chercher sans se prendre la tête avec les accents
function simplifier(texte: string): string {
  return texte
    .toLowerCase()
    .replace(/œ/g, 'oe')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export function chercher<T extends { nom: string }>(liste: T[], recherche: string): T[] {
  const mots = simplifier(recherche).split(/\s+/);
  return liste.filter((truc) => mots.every((mot) => simplifier(truc.nom).includes(mot)));
}

// Devine le repas d'après l'heure. Un kebab à 2 h du matin, c'est "autre".
export function repasProbable(heure: number): TypeDeRepas {
  if (heure < 5) return 'autre';
  if (heure < 11) return 'petit-dej';
  if (heure < 15) return 'midi';
  if (heure < 18) return 'collation';
  return 'soir';
}

export type Idee = { nom: string; quantite: number; unite: Unite };

// "Il te manque 30 g de protéines" -> 300 g de skyr, ou 140 g de poulet.
// Seulement des aliments maigres, sinon la réponse serait toujours le beurre de cacahuète.
export function ideesDeProteines(aliments: Aliment[], manque: number): Idee[] {
  // Trop peu : on s'en fiche. Trop : c'est le matin, il reste toute la journée.
  if (manque < 5 || manque > 60) return [];

  const maigres = aliments.filter((a) => a.unite === 'g' && a.proteines * 4 >= a.kcal * 0.6);

  return maigres.slice(0, 2).map((a) => ({
    nom: a.nom,
    quantite: Math.ceil(((manque / a.proteines) * a.quantite) / 10) * 10,
    unite: a.unite,
  }));
}
