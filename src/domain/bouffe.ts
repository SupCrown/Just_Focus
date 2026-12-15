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

// Un aliment une fois dans l'assiette
export type Ingredient = {
  aliment_id: number;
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
