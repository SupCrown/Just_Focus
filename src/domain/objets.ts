import { ecrireNombre } from './textes';

// Pour donner une idée de ce que ça pèse. Des poids à peu près, je n'ai pas soulevé la baleine.
const OBJETS: { kg: number; un: string; des: string }[] = [
  { kg: 500, un: 'un piano à queue', des: 'pianos à queue' },
  { kg: 700, un: 'une vache', des: 'vaches' },
  { kg: 1200, un: 'une petite voiture', des: 'petites voitures' },
  { kg: 2300, un: 'un rhinocéros', des: 'rhinocéros' },
  { kg: 5000, un: 'un éléphant', des: 'éléphants' },
  { kg: 12000, un: 'un bus', des: 'bus' },
  { kg: 42000, un: 'un avion de ligne vide', des: 'avions de ligne vides' },
  { kg: 150000, un: 'une baleine bleue', des: 'baleines bleues' },
  { kg: 380000, un: 'un TGV', des: 'TGV' },
  { kg: 7300000, un: 'la charpente de la tour Eiffel', des: 'tours Eiffel' },
];

// 15 600 -> "un bus", 11 000 -> "2 éléphants". null si c'est trop léger pour en parler.
export function comparer(kg: number): string | null {
  const objet = OBJETS.filter((o) => o.kg <= kg).pop();
  if (!objet) return null;
  const combien = Math.floor(kg / objet.kg);
  return combien === 1 ? objet.un : `${ecrireNombre(combien)} ${objet.des}`;
}

export type Prochain = { nom: string; manque: number; part: number };

// Le prochain objet à soulever, avec ce qu'il manque
export function prochainObjet(kg: number): Prochain | null {
  const objet = OBJETS.find((o) => o.kg > kg);
  return objet ? { nom: objet.un, manque: objet.kg - kg, part: kg / objet.kg } : null;
}
