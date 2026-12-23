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

export function ajouterJours(dateTexte: string, nombre: number): string {
  const [annee, mois, jour] = dateTexte.split('-').map(Number);
  // JavaScript accepte le 35 décembre et comprend tout seul. C'est beau et inquiétant.
  return dateEnTexte(new Date(annee, mois - 1, jour + nombre));
}

// Le lundi de la semaine où tombe cette date
export function lundiDe(dateTexte: string): string {
  return ajouterJours(dateTexte, -JOURS.indexOf(jourDeLaSemaine(dateTexte)));
}

export function joursEntre(du: string, au: string): number {
  const [a1, m1, j1] = du.split('-').map(Number);
  const [a2, m2, j2] = au.split('-').map(Number);
  // UTC exprès : au changement d'heure un jour fait 23 h, et je refuse de gérer ça
  return (Date.UTC(a2, m2 - 1, j2) - Date.UTC(a1, m1 - 1, j1)) / (24 * 60 * 60 * 1000);
}

// 0 = "Aujourd'hui", 1 = "Hier", -1 = "Demain"...
export function ecrireIlYA(joursEcoules: number): string {
  if (joursEcoules === 0) return "Aujourd'hui";
  if (joursEcoules === 1) return 'Hier';
  if (joursEcoules === -1) return 'Demain';
  return joursEcoules > 0 ? `Il y a ${joursEcoules} jours` : `Dans ${-joursEcoules} jours`;
}

// "2026-12-15" -> "15/12"
export function ecrireDateCourte(dateTexte: string): string {
  const [, mois, jour] = dateTexte.split('-');
  return `${jour}/${mois}`;
}

const MOIS = [
  'janvier',
  'février',
  'mars',
  'avril',
  'mai',
  'juin',
  'juillet',
  'août',
  'septembre',
  'octobre',
  'novembre',
  'décembre',
];

// "2026-12-15" -> "Mardi 15 décembre"
export function ecrireDate(dateTexte: string): string {
  const [, mois, jour] = dateTexte.split('-').map(Number);
  const numero = jour === 1 ? '1er' : jour;
  return `${NOMS_DES_JOURS[jourDeLaSemaine(dateTexte)]} ${numero} ${MOIS[mois - 1]}`;
}

// "2027-03-24" -> "24 mars 2027". Pour ce qui est assez loin pour avoir besoin d'une année.
export function ecrireDateAvecAnnee(dateTexte: string): string {
  const [annee, mois, jour] = dateTexte.split('-').map(Number);
  return `${jour === 1 ? '1er' : jour} ${MOIS[mois - 1]} ${annee}`;
}

// ---------- Les mois (toujours repérés par leur 1er jour) ----------

// "2026-12-01" et 1 -> "2027-01-01"
export function changerDeMois(premier: string, nombre: number): string {
  const [annee, mois] = premier.split('-').map(Number);
  return dateEnTexte(new Date(annee, mois - 1 + nombre, 1));
}

// Le dernier jour, c'est la veille du 1er d'après. Comme ça février se débrouille tout seul.
export function finDuMois(premier: string): string {
  return ajouterJours(changerDeMois(premier, 1), -1);
}

// "2026-12-01" -> "Décembre 2026"
export function ecrireMois(premier: string): string {
  const [annee, mois] = premier.split('-').map(Number);
  const nom = MOIS[mois - 1];
  return `${nom[0].toUpperCase()}${nom.slice(1)} ${annee}`;
}
