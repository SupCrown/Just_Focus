// Dans toute l'app, une date est un simple texte "AAAA-MM-JJ".
// Les vrais objets Date m'ont fait assez de mal comme ça.

export const JOURS = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
] as const;

export type Jour = (typeof JOURS)[number];

export const NOMS_DES_JOURS: Record<Jour, string> = {
  monday: 'Lundi',
  tuesday: 'Mardi',
  wednesday: 'Mercredi',
  thursday: 'Jeudi',
  friday: 'Vendredi',
  saturday: 'Samedi',
  sunday: 'Dimanche',
};

export function dateEnTexte(date: Date): string {
  // Pas de toISOString ici : il donne l'heure de Londres,
  // donc à minuit et demi il pense qu'on est encore hier. Moi aussi, mais bon.
  const annee = date.getFullYear();
  const mois = String(date.getMonth() + 1).padStart(2, '0');
  const jour = String(date.getDate()).padStart(2, '0');
  return `${annee}-${mois}-${jour}`;
}

export function aujourdhui(): string {
  return dateEnTexte(new Date());
}

export function jourDeLaSemaine(dateTexte: string): Jour {
  const [annee, mois, jour] = dateTexte.split('-').map(Number);
  const numero = new Date(annee, mois - 1, jour).getDay();
  // Pour JavaScript la semaine commence le dimanche. On décale tout d'un cran.
  return JOURS[(numero + 6) % 7];
}
